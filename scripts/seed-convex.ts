/**
 * Seed Convex database from existing tasks.json and other data files.
 * Run after `npx convex dev --once --configure=new`
 */
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";
import fs from "node:fs";
import path from "node:path";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!CONVEX_URL) {
  // Try reading from .env.local
  const envPath = path.join(__dirname, "..", ".env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    const match = envContent.match(/NEXT_PUBLIC_CONVEX_URL=(.+)/);
    if (match) {
      process.env.NEXT_PUBLIC_CONVEX_URL = match[1].trim();
    }
  }
}

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!url) {
  console.error("❌ NEXT_PUBLIC_CONVEX_URL not found. Run 'npx convex dev --once --configure=new' first.");
  process.exit(1);
}

const client = new ConvexHttpClient(url);
const dataDir = path.join(__dirname, "..", "data");

async function seedTasks() {
  const filePath = path.join(dataDir, "tasks.json");
  if (!fs.existsSync(filePath)) {
    console.log("  ⚠ No tasks.json found, skipping tasks");
    return 0;
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const tasks = data.tasks || [];
  let count = 0;

  for (const t of tasks) {
    try {
      await client.mutation(api.tasks.create, {
        taskId: t.id,
        title: t.title,
        description: t.description || "",
        project: t.project || "",
        owner: t.owner || "astra",
        status: t.status || "not-started",
        priority: t.priority || "medium",
        tags: t.tags || [],
        notes: (t.notes || []).map((n: { id: string; body: string; by: string; timestamp: string }) => ({
          id: n.id || crypto.randomUUID(),
          body: n.body || "",
          by: n.by || "astra",
          timestamp: n.timestamp || new Date().toISOString(),
        })),
        outputLocation: t.outputLocation || t.output_location,
        reviewers: t.reviewers || [],
        completionCriteria: t.completionCriteria || t.completion_criteria,
        completionEvidence: t.completionEvidence || t.completion_evidence,
        reviewInstructions: t.reviewInstructions || t.review_instructions,
        dueDate: t.dueDate || t.due_date,
        createdBy: t.createdBy || t.created_by || "astra",
      });
      count++;
    } catch (e) {
      console.error(`  ❌ Failed to seed task ${t.id}: ${e}`);
    }
  }
  return count;
}

async function seedProjects() {
  const filePath = path.join(dataDir, "projects.json");
  if (!fs.existsSync(filePath)) {
    console.log("  ⚠ No projects.json found, skipping projects");
    return 0;
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const projects = data.projects || [];
  let count = 0;

  for (const p of projects) {
    try {
      await client.mutation(api.projects.create, {
        projectId: p.id,
        name: p.name,
        description: p.description || "",
        owner: p.owner || "astra",
        status: p.status || "active",
        completionCriteria: p.completionCriteria || p.completion_criteria || "",
        definitionOfDone: p.definitionOfDone || p.definition_of_done || "",
        strategicRelevance: p.strategicRelevance || p.strategic_relevance || "",
        revenueOrLeverage: p.revenueOrLeverage || p.revenue_or_leverage,
        risks: p.risks || [],
      });
      count++;
    } catch (e) {
      console.error(`  ❌ Failed to seed project ${p.id}: ${e}`);
    }
  }
  return count;
}

async function seedCalendar() {
  const filePath = path.join(dataDir, "calendar.json");
  if (!fs.existsSync(filePath)) return 0;

  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const events = data.events || [];
  let count = 0;

  for (const e of events) {
    try {
      await client.mutation(api.calendar.create, {
        eventId: crypto.randomUUID(),
        date: e.date,
        time: e.time,
        title: e.title,
        type: e.type || "event",
        recurring: e.recurring || false,
        source: e.source,
      });
      count++;
    } catch (err) {
      console.error(`  ❌ Failed to seed calendar event: ${err}`);
    }
  }
  return count;
}

async function main() {
  console.log("🌱 Seeding Convex from local data files...\n");

  const taskCount = await seedTasks();
  console.log(`  ✅ Tasks: ${taskCount}`);

  const projectCount = await seedProjects();
  console.log(`  ✅ Projects: ${projectCount}`);

  const calendarCount = await seedCalendar();
  console.log(`  ✅ Calendar events: ${calendarCount}`);

  console.log("\n🎉 Seeding complete!");
}

main().catch((e) => {
  console.error("Seeding failed:", e);
  process.exit(1);
});
