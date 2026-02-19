#!/usr/bin/env tsx
/**
 * Sync tasks.json → SQLite. Run this periodically or after cron sessions modify JSON.
 * This bridges the gap: crons write JSON, this syncs to SQLite.
 * 
 * Run: npx tsx scripts/sync-json-to-sqlite.ts
 */

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "mc.db");
const TASKS_JSON = path.join(DATA_DIR, "tasks.json");

if (!fs.existsSync(DB_PATH)) {
  console.error("Database not found. Run migrate-to-sqlite.ts first.");
  process.exit(1);
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

// Read JSON tasks
const jsonData = JSON.parse(fs.readFileSync(TASKS_JSON, "utf-8"));
const jsonTasks = jsonData.tasks || [];

// Read SQLite tasks
const dbTasks = db.prepare("SELECT id FROM tasks").all() as { id: string }[];
const dbTaskIds = new Set(dbTasks.map(t => t.id));

let inserted = 0;
let updated = 0;

const upsert = db.prepare(`
  INSERT INTO tasks (id, title, description, project, owner, status, priority, tags, notes, output_location, reviewers, completion_criteria, completion_evidence, review_instructions, due_date, created_at, updated_at, created_by, activity)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title,
    description = excluded.description,
    project = excluded.project,
    owner = excluded.owner,
    status = excluded.status,
    priority = excluded.priority,
    tags = excluded.tags,
    notes = excluded.notes,
    output_location = excluded.output_location,
    reviewers = excluded.reviewers,
    completion_criteria = excluded.completion_criteria,
    completion_evidence = excluded.completion_evidence,
    review_instructions = excluded.review_instructions,
    due_date = excluded.due_date,
    updated_at = excluded.updated_at,
    activity = excluded.activity
`);

const syncAll = db.transaction(() => {
  for (const t of jsonTasks) {
    const lowerTags = (t.tags || []).map((tag: string) => tag.toLowerCase());
    let priority = t.priority || "medium";
    if (lowerTags.includes("critical")) priority = "critical";
    else if (lowerTags.includes("high")) priority = "high";

    const isNew = !dbTaskIds.has(t.id);
    
    upsert.run(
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
      t.dueDate || null,
      t.createdAt || new Date().toISOString(),
      t.updatedAt || new Date().toISOString(),
      t.createdBy || "astra",
      JSON.stringify(t.activity || [])
    );

    if (isNew) inserted++;
    else updated++;
  }
});

syncAll();
db.close();

console.log(`Sync complete: ${inserted} new, ${updated} updated, ${jsonTasks.length} total`);
