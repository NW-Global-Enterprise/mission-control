/**
 * Intelligent Job Scheduling Primitives
 * 
 * From Command Center research: 6 scheduling primitives for optimizing
 * cron job execution based on token quotas, system load, and failure patterns.
 */

// ============ Types ============

export type JobPriority = 'critical' | 'high' | 'medium' | 'low'

export interface JobContext {
  id: string
  name: string
  priority: JobPriority
  lastRun?: number
  lastResult?: 'success' | 'failure' | 'timeout'
  failureCount?: number
  quotaUsed?: number
  quotaLimit?: number
}

export interface ScheduleResult {
  shouldRun: boolean
  delayMs?: number
  reason: string
}

// ============ 1. Cooldown ============
// Prevent rapid re-execution of jobs

export function cooldown(
  ctx: JobContext,
  minIntervalMs: number
): ScheduleResult {
  if (!ctx.lastRun) {
    return { shouldRun: true, reason: 'Never run before' }
  }

  const elapsed = Date.now() - ctx.lastRun
  if (elapsed < minIntervalMs) {
    return {
      shouldRun: false,
      delayMs: minIntervalMs - elapsed,
      reason: `Cooldown: ${Math.round((minIntervalMs - elapsed) / 1000)}s remaining`
    }
  }

  return { shouldRun: true, reason: 'Cooldown expired' }
}

// ============ 2. Backoff ============
// Exponential backoff for failed jobs

export function backoff(
  ctx: JobContext,
  baseDelayMs: number = 60000,
  maxDelayMs: number = 3600000,
  multiplier: number = 2
): ScheduleResult {
  if (!ctx.lastResult || ctx.lastResult === 'success') {
    return { shouldRun: true, reason: 'No previous failure' }
  }

  const failures = ctx.failureCount || 1
  const delayMs = Math.min(baseDelayMs * Math.pow(multiplier, failures - 1), maxDelayMs)

  if (ctx.lastRun && Date.now() - ctx.lastRun < delayMs) {
    const remaining = delayMs - (Date.now() - ctx.lastRun)
    return {
      shouldRun: false,
      delayMs: remaining,
      reason: `Backoff: ${Math.round(remaining / 1000)}s remaining (${failures} failures)`
    }
  }

  return { shouldRun: true, reason: 'Backoff expired' }
}

// ============ 3. Jitter ============
// Randomize timing to avoid thundering herd

export function jitter(
  shouldRun: boolean,
  maxJitterMs: number = 30000
): ScheduleResult {
  if (!shouldRun) {
    return { shouldRun: false, reason: 'Base condition not met' }
  }

  const jitterMs = Math.floor(Math.random() * maxJitterMs)
  return {
    shouldRun: true,
    delayMs: jitterMs,
    reason: `Jitter: added ${Math.round(jitterMs / 1000)}s delay`
  }
}

// ============ 4. Quota-Aware ============
// Respect token/API limits

export function quotaAware(
  ctx: JobContext,
  estimatedCost: number,
  reservePercent: number = 20
): ScheduleResult {
  const used = ctx.quotaUsed || 0
  const limit = ctx.quotaLimit || 1000000
  const available = limit - used
  const reserve = limit * (reservePercent / 100)

  if (available - estimatedCost < reserve) {
    return {
      shouldRun: false,
      reason: `Quota: only ${Math.round(available / 1000)}k tokens available (reserve: ${Math.round(reserve / 1000)}k)`
    }
  }

  return { shouldRun: true, reason: 'Quota available' }
}

// ============ 5. Priority Routing ============
// Execute high-priority jobs first

export function priorityRouting(
  jobs: JobContext[],
  maxConcurrent: number = 3
): JobContext[] {
  const priorityOrder: Record<JobPriority, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3
  }

  return jobs
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, maxConcurrent)
}

// ============ 6. Adaptive Timing ============
// Adjust based on system load

export interface SystemLoad {
  cpu: number // 0-100
  memory: number // 0-100
  activeJobs: number
}

export function adaptiveTiming(
  load: SystemLoad,
  threshold: number = 80
): ScheduleResult {
  const maxLoad = Math.max(load.cpu, load.memory)

  if (load.activeJobs >= 5) {
    return {
      shouldRun: false,
      reason: `Load: ${load.activeJobs} jobs already running`
    }
  }

  if (maxLoad > threshold) {
    const delayMs = (maxLoad - threshold) * 1000 // 1s per % over threshold
    return {
      shouldRun: false,
      delayMs,
      reason: `Load: ${maxLoad}% (threshold: ${threshold}%)`
    }
  }

  return { shouldRun: true, reason: 'System load acceptable' }
}

// ============ Combined Scheduler ============

export function shouldRunJob(
  ctx: JobContext,
  options: {
    minIntervalMs?: number
    baseBackoffMs?: number
    maxJitterMs?: number
    estimatedQuotaCost?: number
    systemLoad?: SystemLoad
  } = {}
): ScheduleResult {
  // 1. Check cooldown
  if (options.minIntervalMs) {
    const result = cooldown(ctx, options.minIntervalMs)
    if (!result.shouldRun) return result
  }

  // 2. Check backoff
  const backoffResult = backoff(ctx, options.baseBackoffMs || 60000)
  if (!backoffResult.shouldRun) return backoffResult

  // 3. Check quota
  if (options.estimatedQuotaCost) {
    const quotaResult = quotaAware(ctx, options.estimatedQuotaCost)
    if (!quotaResult.shouldRun) return quotaResult
  }

  // 4. Check system load
  if (options.systemLoad) {
    const loadResult = adaptiveTiming(options.systemLoad)
    if (!loadResult.shouldRun) return loadResult
  }

  // 5. Apply jitter
  if (options.maxJitterMs) {
    return jitter(true, options.maxJitterMs)
  }

  return { shouldRun: true, reason: 'All checks passed' }
}

// ============ Example Usage ============

/**
 * // In cron job handler:
 * 
 * const jobCtx: JobContext = {
 *   id: 'morning-brief',
 *   name: 'Morning Brief',
 *   priority: 'high',
 *   lastRun: lastRunTime,
 *   lastResult: lastResult,
 *   failureCount: failures,
 *   quotaUsed: tokensUsed,
 *   quotaLimit: 1000000
 * }
 * 
 * const decision = shouldRunJob(jobCtx, {
 *   minIntervalMs: 24 * 60 * 60 * 1000, // 24h cooldown
 *   baseBackoffMs: 5 * 60 * 1000, // 5min backoff
 *   maxJitterMs: 60000, // 1min jitter
 *   estimatedQuotaCost: 5000, // ~5k tokens
 *   systemLoad: { cpu: 45, memory: 60, activeJobs: 1 }
 * })
 * 
 * if (decision.shouldRun) {
 *   if (decision.delayMs) {
 *     setTimeout(runJob, decision.delayMs)
 *   } else {
 *     runJob()
 *   }
 * } else {
 *   console.log(`Skipping: ${decision.reason}`)
 * }
 */
