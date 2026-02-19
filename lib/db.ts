import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

const DB_PATH = path.join(process.cwd(), "data", "mc.db");

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL"); // Better concurrent read/write
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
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

    CREATE TABLE IF NOT EXISTS projects (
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

    CREATE TABLE IF NOT EXISTS activity_events (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      action TEXT NOT NULL,
      by_agent TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'system',
      task_id TEXT,
      task_title TEXT
    );

    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'X',
      stage TEXT NOT NULL DEFAULT 'idea',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS calendar_events (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      time TEXT,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'event',
      recurring INTEGER NOT NULL DEFAULT 0,
      source TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project);
    CREATE INDEX IF NOT EXISTS idx_tasks_owner ON tasks(owner);
    CREATE INDEX IF NOT EXISTS idx_activity_timestamp ON activity_events(timestamp);
    CREATE INDEX IF NOT EXISTS idx_content_stage ON content_items(stage);
  `);
}

// --- Task operations ---

export type DbTask = {
  id: string;
  title: string;
  description: string;
  project: string;
  owner: string;
  status: string;
  priority: string;
  tags: string[];
  notes: Array<{ id: string; body: string; by: string; timestamp: string }>;
  output_location: string | null;
  reviewers: string[];
  completion_criteria: string | null;
  completion_evidence: string | null;
  review_instructions: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  activity: Array<{ timestamp: string; action: string; by: string }>;
};

function rowToTask(row: Record<string, unknown>): DbTask {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    project: row.project as string,
    owner: row.owner as string,
    status: row.status as string,
    priority: row.priority as string,
    tags: JSON.parse((row.tags as string) || "[]"),
    notes: JSON.parse((row.notes as string) || "[]"),
    output_location: row.output_location as string | null,
    reviewers: JSON.parse((row.reviewers as string) || "[]"),
    completion_criteria: row.completion_criteria as string | null,
    completion_evidence: row.completion_evidence as string | null,
    review_instructions: row.review_instructions as string | null,
    due_date: row.due_date as string | null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    created_by: row.created_by as string,
    activity: JSON.parse((row.activity as string) || "[]"),
  };
}

export function getAllTasks(): DbTask[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM tasks ORDER BY created_at DESC").all() as Record<string, unknown>[];
  return rows.map(rowToTask);
}

export function getTasksByStatus(status: string): DbTask[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM tasks WHERE status = ? ORDER BY created_at DESC").all(status) as Record<string, unknown>[];
  return rows.map(rowToTask);
}

export function getTaskById(id: string): DbTask | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? rowToTask(row) : null;
}

export function createTask(task: Omit<DbTask, "activity"> & { activity?: DbTask["activity"] }): DbTask {
  const db = getDb();
  const now = new Date().toISOString();
  const activity = task.activity || [{ timestamp: now, action: "Task created", by: task.created_by }];
  
  db.prepare(`
    INSERT INTO tasks (id, title, description, project, owner, status, priority, tags, notes, output_location, reviewers, completion_criteria, completion_evidence, review_instructions, due_date, created_at, updated_at, created_by, activity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    task.id,
    task.title,
    task.description,
    task.project,
    task.owner,
    task.status,
    task.priority,
    JSON.stringify(task.tags),
    JSON.stringify(task.notes),
    task.output_location || null,
    JSON.stringify(task.reviewers),
    task.completion_criteria || null,
    task.completion_evidence || null,
    task.review_instructions || null,
    task.due_date || null,
    task.created_at || now,
    task.updated_at || now,
    task.created_by,
    JSON.stringify(activity)
  );

  return getTaskById(task.id)!;
}

export function updateTask(id: string, updates: Partial<DbTask>): DbTask | null {
  const db = getDb();
  const existing = getTaskById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: unknown[] = [];

  const fieldMap: Record<string, string> = {
    title: "title", description: "description", project: "project",
    owner: "owner", status: "status", priority: "priority",
    output_location: "output_location", completion_criteria: "completion_criteria",
    completion_evidence: "completion_evidence", review_instructions: "review_instructions",
    due_date: "due_date", created_by: "created_by",
  };

  for (const [key, col] of Object.entries(fieldMap)) {
    if (key in updates) {
      fields.push(`${col} = ?`);
      values.push((updates as Record<string, unknown>)[key]);
    }
  }

  // JSON fields
  if (updates.tags) { fields.push("tags = ?"); values.push(JSON.stringify(updates.tags)); }
  if (updates.notes) { fields.push("notes = ?"); values.push(JSON.stringify(updates.notes)); }
  if (updates.reviewers) { fields.push("reviewers = ?"); values.push(JSON.stringify(updates.reviewers)); }
  if (updates.activity) { fields.push("activity = ?"); values.push(JSON.stringify(updates.activity)); }

  fields.push("updated_at = ?");
  values.push(now);
  values.push(id);

  if (fields.length > 1) {
    db.prepare(`UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`).run(...values);
  }

  return getTaskById(id);
}

export function deleteTask(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return result.changes > 0;
}

// --- Project operations ---

export type DbProject = {
  id: string;
  name: string;
  description: string;
  owner: string;
  status: string;
  completion_criteria: string;
  definition_of_done: string;
  strategic_relevance: string;
  revenue_or_leverage: string | null;
  risks: string[];
  created_at: string;
  updated_at: string;
};

function rowToProject(row: Record<string, unknown>): DbProject {
  return {
    id: row.id as string,
    name: row.name as string,
    description: row.description as string,
    owner: row.owner as string,
    status: row.status as string,
    completion_criteria: row.completion_criteria as string,
    definition_of_done: row.definition_of_done as string,
    strategic_relevance: row.strategic_relevance as string,
    revenue_or_leverage: row.revenue_or_leverage as string | null,
    risks: JSON.parse((row.risks as string) || "[]"),
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function getAllProjects(): DbProject[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM projects ORDER BY created_at ASC").all() as Record<string, unknown>[];
  return rows.map(rowToProject);
}

// --- Activity operations ---

export type DbActivityEvent = {
  id: string;
  timestamp: string;
  action: string;
  by_agent: string;
  type: string;
  task_id: string | null;
  task_title: string | null;
};

export function getRecentActivity(limit = 50): DbActivityEvent[] {
  const db = getDb();
  return db.prepare("SELECT * FROM activity_events ORDER BY timestamp DESC LIMIT ?").all(limit) as DbActivityEvent[];
}

export function addActivityEvent(event: DbActivityEvent): void {
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO activity_events (id, timestamp, action, by_agent, type, task_id, task_title)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(event.id, event.timestamp, event.action, event.by_agent, event.type, event.task_id, event.task_title);
}

// --- Content operations ---

export type DbContentItem = {
  id: string;
  title: string;
  body: string;
  platform: string;
  stage: string;
  created_at: string;
  updated_at: string;
};

export function getAllContent(): DbContentItem[] {
  const db = getDb();
  return db.prepare("SELECT * FROM content_items ORDER BY updated_at DESC").all() as DbContentItem[];
}

export function createContent(item: DbContentItem): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO content_items (id, title, body, platform, stage, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(item.id, item.title, item.body, item.platform, item.stage, item.created_at, item.updated_at);
}

export function updateContentStage(id: string, stage: string): void {
  const db = getDb();
  db.prepare("UPDATE content_items SET stage = ?, updated_at = ? WHERE id = ?").run(stage, new Date().toISOString(), id);
}

// --- Calendar operations ---

export function getAllCalendarEvents(): Array<{ id: string; date: string; time: string | null; title: string; type: string; recurring: boolean; source: string | null }> {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM calendar_events ORDER BY date ASC, time ASC").all() as Array<Record<string, unknown>>;
  return rows.map(r => ({
    id: r.id as string,
    date: r.date as string,
    time: r.time as string | null,
    title: r.title as string,
    type: r.type as string,
    recurring: (r.recurring as number) === 1,
    source: r.source as string | null,
  }));
}
