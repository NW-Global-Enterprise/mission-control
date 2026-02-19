#!/usr/bin/env node

const lighthouseModule = require('lighthouse');
const lighthouse = lighthouseModule.default || lighthouseModule;
const chromeLauncher = require('chrome-launcher');
const puppeteer = require('puppeteer');
const { AxePuppeteer } = require('@axe-core/puppeteer');

const LIGHTHOUSE_TIMEOUT_MS = 30000;
const PAGE_TIMEOUT_MS = 30000;
const MOBILE_VIEWPORT = { width: 375, height: 667 };

function normalizeUrl(input) {
  if (!input) {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function printUsage() {
  console.error('Usage: node qa.js <url>');
}

function formatPassFail(pass) {
  return pass ? 'PASS' : 'FAIL';
}

(async () => {
  const normalizedUrl = normalizeUrl(process.argv[2]);

  if (!normalizedUrl) {
    printUsage();
    process.exit(1);
  }

  let lighthouseRunnerResult = null;
  let chrome = null;
  let browser = null;

  const report = {
    lighthouse: {
      pass: false,
      performanceScore: null,
      fcpSeconds: null,
      issues: [],
    },
    viewportMeta: { pass: false, details: '' },
    horizontalScroll: { pass: false, details: '' },
    consoleErrors: { pass: true, errors: [] },
    accessibility: {
      pass: false,
      violations: [],
      issues: [],
    },
  };

  try {
    chrome = await chromeLauncher.launch({
      chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
    });

    lighthouseRunnerResult = await lighthouse(normalizedUrl, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance'],
      formFactor: 'mobile',
      screenEmulation: {
        mobile: true,
        width: MOBILE_VIEWPORT.width,
        height: MOBILE_VIEWPORT.height,
        deviceScaleFactor: 2,
        disabled: false,
      },
      maxWaitForLoad: LIGHTHOUSE_TIMEOUT_MS,
      throttlingMethod: 'simulate',
    });

    const lhr = lighthouseRunnerResult.lhr;
    const rawPerformanceScore = lhr.categories.performance.score;
    const performanceScore = Math.round((rawPerformanceScore || 0) * 100);
    const fcpMs = lhr.audits['first-contentful-paint'].numericValue;
    const fcpSeconds = Number((fcpMs / 1000).toFixed(2));

    report.lighthouse.performanceScore = performanceScore;
    report.lighthouse.fcpSeconds = fcpSeconds;

    if (performanceScore < 80) {
      report.lighthouse.issues.push(`Performance score ${performanceScore} is below threshold (80).`);
    }

    if (!(fcpSeconds < 2)) {
      report.lighthouse.issues.push(`FCP ${fcpSeconds}s is not below threshold (2s).`);
    }

    report.lighthouse.pass = report.lighthouse.issues.length === 0;

    browser = await puppeteer.connect({
      browserURL: `http://127.0.0.1:${chrome.port}`,
    });

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(PAGE_TIMEOUT_MS);
    await page.setViewport({
      width: MOBILE_VIEWPORT.width,
      height: MOBILE_VIEWPORT.height,
      isMobile: true,
      deviceScaleFactor: 2,
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        report.consoleErrors.errors.push(msg.text());
      }
    });

    await page.goto(normalizedUrl, { waitUntil: 'networkidle2', timeout: PAGE_TIMEOUT_MS });

    const viewportMetaExists = await page.$('meta[name="viewport"]');
    report.viewportMeta.pass = Boolean(viewportMetaExists);
    report.viewportMeta.details = report.viewportMeta.pass
      ? 'Meta viewport tag exists.'
      : 'Missing <meta name="viewport"> tag.';

    const noHorizontalScroll = await page.evaluate((viewportWidth) => {
      return document.documentElement.scrollWidth <= viewportWidth;
    }, MOBILE_VIEWPORT.width);

    report.horizontalScroll.pass = noHorizontalScroll;
    report.horizontalScroll.details = noHorizontalScroll
      ? `No horizontal scroll at ${MOBILE_VIEWPORT.width}px.`
      : `Horizontal scroll detected at ${MOBILE_VIEWPORT.width}px.`;

    report.consoleErrors.pass = report.consoleErrors.errors.length === 0;

    const axeResults = await new AxePuppeteer(page).analyze();
    const trackedViolationIds = new Set([
      'image-alt',
      'aria-allowed-attr',
      'aria-required-attr',
      'aria-valid-attr',
      'aria-valid-attr-value',
      'color-contrast',
    ]);

    report.accessibility.violations = axeResults.violations
      .filter((v) => trackedViolationIds.has(v.id))
      .map((v) => ({
        id: v.id,
        impact: v.impact || 'unknown',
        nodes: v.nodes.length,
        description: v.description,
      }));

    report.accessibility.pass = report.accessibility.violations.length === 0;

    if (!report.accessibility.pass) {
      report.accessibility.issues = report.accessibility.violations.map(
        (v) => `${v.id} (impact: ${v.impact}, nodes: ${v.nodes})`
      );
    }
  } catch (error) {
    console.error('QA run failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }

    if (chrome) {
      try {
        await chrome.kill();
      } catch (_) {}
    }
  }

  const checks = [
    {
      name: 'Lighthouse performance (mobile)',
      pass: report.lighthouse.pass,
      details: `Score: ${report.lighthouse.performanceScore}, FCP: ${report.lighthouse.fcpSeconds}s`,
      issues: report.lighthouse.issues,
    },
    {
      name: 'Meta viewport tag',
      pass: report.viewportMeta.pass,
      details: report.viewportMeta.details,
      issues: report.viewportMeta.pass ? [] : [report.viewportMeta.details],
    },
    {
      name: 'No horizontal scroll at 375px',
      pass: report.horizontalScroll.pass,
      details: report.horizontalScroll.details,
      issues: report.horizontalScroll.pass ? [] : [report.horizontalScroll.details],
    },
    {
      name: 'Console errors during load',
      pass: report.consoleErrors.pass,
      details: report.consoleErrors.pass
        ? 'No console errors captured.'
        : `${report.consoleErrors.errors.length} console error(s) captured.`,
      issues: report.consoleErrors.errors,
    },
    {
      name: 'Accessibility (axe tracked rules)',
      pass: report.accessibility.pass,
      details: report.accessibility.pass
        ? 'No tracked violations found.'
        : `${report.accessibility.violations.length} tracked violation(s) found.`,
      issues: report.accessibility.issues,
    },
  ];

  const overallPass = checks.every((check) => check.pass) && process.exitCode !== 1;

  console.log('=== QA CHECKLIST REPORT ===');
  console.log(`URL: ${normalizedUrl}`);
  console.log(`Overall: ${formatPassFail(overallPass)}`);
  console.log('');

  for (const check of checks) {
    console.log(`[${formatPassFail(check.pass)}] ${check.name}`);
    console.log(`  Details: ${check.details}`);

    if (check.issues.length > 0) {
      console.log('  Issues:');
      for (const issue of check.issues) {
        console.log(`    - ${issue}`);
      }
    }

    console.log('');
  }

  if (!overallPass) {
    process.exit(1);
  }
})();
