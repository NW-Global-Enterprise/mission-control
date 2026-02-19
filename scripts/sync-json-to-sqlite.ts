#!/usr/bin/env tsx

/**
 * Sync JSON data files to SQLite database
 * This script reads all JSON files in data/ and syncs them to mc.db
 */

import Database from 'better-sqlite3';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');
const DB_PATH = join(DATA_DIR, 'mc.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

type Task = {
  id: string;
  title: string;
  description: string;
  project: string;
  owner: string;
  status: string;
  priority: string;
  tags: string[];
  notes: string[];
  output_location?: string;
  reviewers: string[];
  completion_criteria?: string;
  completion_evidence?: string;
  review_instructions?: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  activity: any[];
};

type Project = {
  id: string;
  name: string;
  description: string;
  owner: string;
  status: string;
  completion_criteria: string;
  definition_of_done: string;
  strategic_relevance: string;
  revenue_or_leverage?: string;
  risks: string[];
  created_at: string;
  updated_at: string;
};

type ActivityEvent = {
  id: string;
  timestamp: string;
  action: string;
  by_agent: string;
  type?: string;
  task_id?: string;
  task_title?: string;
};

type ContentItem = {
  id: string;
  title: string;
  body: string;
  platform: string;
  stage: string;
  created_at: string;
  updated_at: string;
};

type CalendarEvent = {
  id: string;
  date: string;
  time?: string;
  title: string;
  type: string;
  recurring: number;
  source?: string;
};

// Sync tasks
function syncTasks() {
  const tasksFile = join(DATA_DIR, 'tasks.json');
  const tasksJson = JSON.parse(readFileSync(tasksFile, 'utf-8'));
  const tasksData = tasksJson.tasks as Task[];

  const insertTask = db.prepare(`
    INSERT OR REPLACE INTO tasks (
      id, title, description, project, owner, status, priority, tags, notes,
      output_location, reviewers, completion_criteria, completion_evidence,
      review_instructions, due_date, created_at, updated_at, created_by, activity
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const existingTasks = new Set(
    db.prepare('SELECT id FROM tasks').all().map((r: any) => r.id)
  );

  let updated = 0;
  let inserted = 0;

  for (const task of tasksData) {
    insertTask.run(
      task.id,
      task.title,
      task.description || '',
      task.project || '',
      task.owner || 'astra',
      task.status || 'not-started',
      task.priority || 'medium',
      JSON.stringify(task.tags || []),
      JSON.stringify(task.notes || []),
      (task as any).outputLocation || (task as any).output_location || null,
      JSON.stringify(task.reviewers || []),
      (task as any).completionCriteria || (task as any).completion_criteria || null,
      (task as any).completionEvidence || (task as any).completion_evidence || null,
      (task as any).reviewInstructions || (task as any).review_instructions || null,
      (task as any).dueDate || (task as any).due_date || null,
      (task as any).createdAt || (task as any).created_at || new Date().toISOString(),
      (task as any).updatedAt || (task as any).updated_at || new Date().toISOString(),
      (task as any).createdBy || (task as any).created_by || 'astra',
      JSON.stringify(task.activity || [])
    );

    if (existingTasks.has(task.id)) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log(`Tasks: ${inserted} inserted, ${updated} updated`);

  // Clean up deleted tasks
  const currentTaskIds = new Set(tasksData.map((t) => t.id));
  const deleted = db.prepare('DELETE FROM tasks WHERE id = ?');
  let deletedCount = 0;
  for (const id of existingTasks) {
    if (!currentTaskIds.has(id)) {
      deleted.run(id);
      deletedCount++;
    }
  }
  if (deletedCount > 0) {
    console.log(`Tasks: ${deletedCount} deleted`);
  }
}

// Sync projects
function syncProjects() {
  const projectsFile = join(DATA_DIR, 'projects.json');
  const projectsJson = JSON.parse(readFileSync(projectsFile, 'utf-8'));
  const projectsData = projectsJson.projects as Project[];

  const insertProject = db.prepare(`
    INSERT OR REPLACE INTO projects (
      id, name, description, owner, status, completion_criteria, definition_of_done,
      strategic_relevance, revenue_or_leverage, risks, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const existingProjects = new Set(
    db.prepare('SELECT id FROM projects').all().map((r: any) => r.id)
  );

  let updated = 0;
  let inserted = 0;

  for (const project of projectsData) {
    insertProject.run(
      project.id,
      project.name,
      project.description || '',
      project.owner || 'astra',
      project.status || 'active',
      (project as any).completionCriteria || (project as any).completion_criteria || '',
      (project as any).definitionOfDone || (project as any).definition_of_done || '',
      (project as any).strategicRelevance || (project as any).strategic_relevance || '',
      (project as any).revenueOrLeverage || (project as any).revenue_or_leverage || null,
      JSON.stringify(project.risks || []),
      (project as any).createdAt || (project as any).created_at || new Date().toISOString(),
      (project as any).updatedAt || (project as any).updated_at || new Date().toISOString()
    );

    if (existingProjects.has(project.id)) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log(`Projects: ${inserted} inserted, ${updated} updated`);

  // Clean up deleted projects
  const currentProjectIds = new Set(projectsData.map((p) => p.id));
  const deleted = db.prepare('DELETE FROM projects WHERE id = ?');
  let deletedCount = 0;
  for (const id of existingProjects) {
    if (!currentProjectIds.has(id)) {
      deleted.run(id);
      deletedCount++;
    }
  }
  if (deletedCount > 0) {
    console.log(`Projects: ${deletedCount} deleted`);
  }
}

// Sync activity
function syncActivity() {
  const activityFile = join(DATA_DIR, 'activity.json');
  const activityJson = JSON.parse(readFileSync(activityFile, 'utf-8'));
  const activityData = activityJson.events as ActivityEvent[];

  const insertActivity = db.prepare(`
    INSERT OR REPLACE INTO activity_events (
      id, timestamp, action, by_agent, type, task_id, task_title
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const existingActivity = new Set(
    db.prepare('SELECT id FROM activity_events').all().map((r: any) => r.id)
  );

  let updated = 0;
  let inserted = 0;

  for (const event of activityData) {
    insertActivity.run(
      event.id,
      event.timestamp,
      event.action,
      (event as any).byAgent || (event as any).by_agent || 'system',
      event.type || 'system',
      (event as any).taskId || (event as any).task_id || null,
      (event as any).taskTitle || (event as any).task_title || null
    );

    if (existingActivity.has(event.id)) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log(`Activity: ${inserted} inserted, ${updated} updated`);

  // Clean up deleted activity
  const currentIds = new Set(activityData.map((e) => e.id));
  const deleted = db.prepare('DELETE FROM activity_events WHERE id = ?');
  let deletedCount = 0;
  for (const id of existingActivity) {
    if (!currentIds.has(id)) {
      deleted.run(id);
      deletedCount++;
    }
  }
  if (deletedCount > 0) {
    console.log(`Activity: ${deletedCount} deleted`);
  }
}

// Sync content
function syncContent() {
  const contentFile = join(DATA_DIR, 'content.json');
  const contentJson = JSON.parse(readFileSync(contentFile, 'utf-8'));
  const contentData = contentJson.items as ContentItem[];

  const insertContent = db.prepare(`
    INSERT OR REPLACE INTO content_items (
      id, title, body, platform, stage, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const existingContent = new Set(
    db.prepare('SELECT id FROM content_items').all().map((r: any) => r.id)
  );

  let updated = 0;
  let inserted = 0;

  for (const item of contentData) {
    insertContent.run(
      item.id,
      item.title,
      item.body || '',
      item.platform || 'X',
      item.stage || 'idea',
      (item as any).createdAt || (item as any).created_at || new Date().toISOString(),
      (item as any).updatedAt || (item as any).updated_at || new Date().toISOString()
    );

    if (existingContent.has(item.id)) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log(`Content: ${inserted} inserted, ${updated} updated`);

  // Clean up deleted content
  const currentIds = new Set(contentData.map((c) => c.id));
  const deleted = db.prepare('DELETE FROM content_items WHERE id = ?');
  let deletedCount = 0;
  for (const id of existingContent) {
    if (!currentIds.has(id)) {
      deleted.run(id);
      deletedCount++;
    }
  }
  if (deletedCount > 0) {
    console.log(`Content: ${deletedCount} deleted`);
  }
}

// Sync calendar
function syncCalendar() {
  const calendarFile = join(DATA_DIR, 'calendar.json');
  const calendarJson = JSON.parse(readFileSync(calendarFile, 'utf-8'));
  const calendarData = calendarJson.events as CalendarEvent[];

  const insertEvent = db.prepare(`
    INSERT OR REPLACE INTO calendar_events (
      id, date, time, title, type, recurring, source
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const existingEvents = new Set(
    db.prepare('SELECT id FROM calendar_events').all().map((r: any) => r.id)
  );

  let updated = 0;
  let inserted = 0;

  for (const event of calendarData) {
    insertEvent.run(
      event.id,
      event.date,
      event.time || null,
      event.title,
      event.type,
      event.recurring ? 1 : 0,
      event.source || null
    );

    if (existingEvents.has(event.id)) {
      updated++;
    } else {
      inserted++;
    }
  }

  console.log(`Calendar: ${inserted} inserted, ${updated} updated`);

  // Clean up deleted events
  const currentIds = new Set(calendarData.map((e) => e.id));
  const deleted = db.prepare('DELETE FROM calendar_events WHERE id = ?');
  let deletedCount = 0;
  for (const id of existingEvents) {
    if (!currentIds.has(id)) {
      deleted.run(id);
      deletedCount++;
    }
  }
  if (deletedCount > 0) {
    console.log(`Calendar: ${deletedCount} deleted`);
  }
}

// Main
try {
  console.log('Syncing JSON data to SQLite...');
  syncTasks();
  syncProjects();
  syncActivity();
  syncContent();
  syncCalendar();
  console.log('✓ Sync complete');
} catch (error) {
  console.error('Sync failed:', error);
  process.exit(1);
} finally {
  db.close();
}
