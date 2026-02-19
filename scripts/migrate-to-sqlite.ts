#!/usr/bin/env tsx
/**
 * Migrate all JSON data files to SQLite database.
 * Run: npx tsx scripts/migrate-to-sqlite.ts
 */

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "mc.db");

// Delete existing DB for clean migration
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log("Deleted existing database");
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Create schema
db.exec(`
  CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    project TEXT NOT NULL DEFAULT '',
    owner TEXT NOT NULL DEFAULT 'astra',
    status TEXT NOT NULL DEFAULT 'not-started',
    priority TEXT NOT NULL DEFAULT 'medium',
    tags TEXT NOT NULL DEFAULT '[]',
    notes TEXT NOT NULL DEFAULT '[]',
    output_location TEXT,
    reviewers TEXT NOT NULL DEFAULT '[]',
    completion_criteria TEXT,
    completion_evidence TEXT,
    review_instructions TEXT,
    due_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    created_by TEXT NOT NULL DEFAULT 'astra',
    activity TEXT NOT NULL DEFAULT '[]'
  );

  CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    owner TEXT NOT NULL DEFAULT 'astra',
    status TEXT NOT NULL DEFAULT 'active',
    completion_criteria TEXT NOT NULL DEFAULT '',
    definition_of_done TEXT NOT NULL DEFAULT '',
    strategic_relevance TEXT NOT NULL DEFAULT '',
    revenue_or_leverage TEXT,
    risks TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE activity_events (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    action TEXT NOT NULL,
    by_agent TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'system',
    task_id TEXT,
    task_title TEXT
  );

  CREATE TABLE content_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    platform TEXT NOT NULL DEFAULT 'X',
    stage TEXT NOT NULL DEFAULT 'idea',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE calendar_events (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    time TEXT,
    title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'event',
    recurring INTEGER NOT NULL DEFAULT 0,
    source TEXT
  );

  CREATE INDEX idx_tasks_status ON tasks(status);
  CREATE INDEX idx_tasks_project ON tasks(project);
  CREATE INDEX idx_tasks_owner ON tasks(owner);
  CREATE INDEX idx_activity_timestamp ON activity_events(timestamp);
  CREATE INDEX idx_content_stage ON content_items(stage);
`);

console.log("Schema created");

// --- Migrate tasks ---
const tasksFile = path.join(DATA_DIR, "tasks.json");
if (fs.existsSync(tasksFile)) {
  const data = JSON.parse(fs.readFileSync(tasksFile, "utf-8"));
  const tasks = data.tasks || [];
  
  const insertTask = db.prepare(`
    INSERT INTO tasks (id, title, description, project, owner, status, priority, tags, notes, output_location, reviewers, completion_criteria, completion_evidence, review_instructions, due_date, created_at, updated_at, created_by, activity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((tasks: any[]) => {
    for (const t of tasks) {
      // Derive priority from tags
      const lowerTags = (t.tags || []).map((tag: string) => tag.toLowerCase());
      let priority = t.priority || "medium";
      if (lowerTags.includes("critical")) priority = "critical";
      else if (lowerTags.includes("high")) priority = "high";
      else if (lowerTags.includes("medium")) priority = "medium";
      else if (lowerTags.includes("low")) priority = "low";

      insertTask.run(
        t.id,
        t.title || "",
        t.description || "",
        t.project || "",
        t.owner || "astra",
        t.status || "not-started",
        priority,
        JSON.stringify(t.tags || []),
        JSON.stringify(t.notes || []),
        t.outputLocation || null,
        JSON.stringify(t.reviewers || []),
        t.completionCriteria || null,
        t.completionEvidence || null,
        t.reviewInstructions || null,
        null, // due_date
        t.createdAt || new Date().toISOString(),
        t.updatedAt || new Date().toISOString(),
        t.createdBy || "astra",
        JSON.stringify(t.activity || [])
      );
    }
  });

  insertMany(tasks);
  console.log(`Migrated ${tasks.length} tasks`);
}

// --- Migrate projects ---
const projectsFile = path.join(DATA_DIR, "projects.json");
if (fs.existsSync(projectsFile)) {
  const data = JSON.parse(fs.readFileSync(projectsFile, "utf-8"));
  const projects = data.projects || [];

  const insertProject = db.prepare(`
    INSERT INTO projects (id, name, description, owner, status, completion_criteria, definition_of_done, strategic_relevance, revenue_or_leverage, risks, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of projects) {
    insertProject.run(
      p.id,
      p.name || "",
      p.description || "",
      p.owner || "astra",
      p.status || "active",
      p.completionCriteria || "",
      p.definitionOfDone || "",
      p.strategicRelevance || "",
      p.revenueOrLeverage || null,
      JSON.stringify(p.risks || []),
      p.createdAt || new Date().toISOString(),
      p.updatedAt || new Date().toISOString()
    );
  }
  console.log(`Migrated ${projects.length} projects`);
}

// --- Migrate activity ---
const activityFile = path.join(DATA_DIR, "activity.json");
if (fs.existsSync(activityFile)) {
  const data = JSON.parse(fs.readFileSync(activityFile, "utf-8"));
  const events = data.events || [];

  const insertEvent = db.prepare(`
    INSERT INTO activity_events (id, timestamp, action, by_agent, type, task_id, task_title)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const e of events) {
    insertEvent.run(
      e.id,
      e.timestamp || new Date().toISOString(),
      e.action || "",
      e.by || "astra",
      e.type || "system",
      e.taskId || null,
      e.taskTitle || null
    );
  }
  console.log(`Migrated ${events.length} activity events`);
}

// --- Migrate content ---
const contentFile = path.join(DATA_DIR, "content.json");
if (fs.existsSync(contentFile)) {
  const data = JSON.parse(fs.readFileSync(contentFile, "utf-8"));
  const items = data.items || [];

  const insertContent = db.prepare(`
    INSERT INTO content_items (id, title, body, platform, stage, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of items) {
    insertContent.run(
      c.id,
      c.title || "",
      c.body || "",
      c.platform || "X",
      c.stage || "idea",
      c.createdAt || new Date().toISOString(),
      c.updatedAt || new Date().toISOString()
    );
  }
  console.log(`Migrated ${items.length} content items`);
}

// --- Migrate calendar ---
const calendarFile = path.join(DATA_DIR, "calendar.json");
if (fs.existsSync(calendarFile)) {
  const data = JSON.parse(fs.readFileSync(calendarFile, "utf-8"));
  const events = data.events || [];

  const insertCal = db.prepare(`
    INSERT INTO calendar_events (id, date, time, title, type, recurring, source)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    insertCal.run(
      `cal-${i}`,
      e.date || "",
      e.time || null,
      e.title || "",
      e.type || "event",
      e.recurring ? 1 : 0,
      e.source || null
    );
  }
  console.log(`Migrated ${events.length} calendar events`);
}

db.close();
console.log(`\nMigration complete! Database: ${DB_PATH}`);
