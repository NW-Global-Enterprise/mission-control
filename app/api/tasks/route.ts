import { NextResponse } from "next/server";
import { getAllTasks, createTask, updateTask, deleteTask, getTaskById, addActivityEvent } from "@/lib/db";
import crypto from "node:crypto";

export async function GET() {
  try {
    const tasks = getAllTasks();
    // Convert DB format to frontend format
    const formatted = tasks.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description,
      project: t.project,
      owner: t.owner,
      status: t.status,
      priority: t.priority,
      tags: t.tags,
      notes: t.notes,
      outputLocation: t.output_location,
      reviewers: t.reviewers,
      completionCriteria: t.completion_criteria,
      completionEvidence: t.completion_evidence,
      reviewInstructions: t.review_instructions,
      dueDate: t.due_date,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      createdBy: t.created_by,
      activity: t.activity,
    }));
    return NextResponse.json({ tasks: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();
    
    // Generate task ID
    const allTasks = getAllTasks();
    const maxNum = allTasks.reduce((max, t) => {
      const match = t.id.match(/^t-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    const newId = `t-${maxNum + 1}`;

    const task = createTask({
      id: newId,
      title: body.title || "Untitled Task",
      description: body.description || "",
      project: body.project || "",
      owner: body.owner || "astra",
      status: body.status || "not-started",
      priority: body.priority || "medium",
      tags: body.tags || [],
      notes: [],
      output_location: body.outputLocation || null,
      reviewers: body.reviewers || [],
      completion_criteria: body.completionCriteria || null,
      completion_evidence: null,
      review_instructions: null,
      due_date: body.dueDate || null,
      created_at: now,
      updated_at: now,
      created_by: body.createdBy || "tyler",
    });

    // Log activity
    addActivityEvent({
      id: crypto.randomUUID(),
      timestamp: now,
      action: `Created task: ${task.title}`,
      by_agent: task.created_by,
      type: "task",
      task_id: task.id,
      task_title: task.title,
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "Missing task id" }, { status: 400 });

    const existing = getTaskById(id);
    if (!existing) return NextResponse.json({ error: "Task not found" }, { status: 404 });

    // Map camelCase to snake_case
    const dbUpdates: Record<string, unknown> = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.project !== undefined) dbUpdates.project = updates.project;
    if (updates.owner !== undefined) dbUpdates.owner = updates.owner;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
    if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
    if (updates.outputLocation !== undefined) dbUpdates.output_location = updates.outputLocation;
    if (updates.reviewers !== undefined) dbUpdates.reviewers = updates.reviewers;
    if (updates.completionCriteria !== undefined) dbUpdates.completion_criteria = updates.completionCriteria;
    if (updates.completionEvidence !== undefined) dbUpdates.completion_evidence = updates.completionEvidence;
    if (updates.reviewInstructions !== undefined) dbUpdates.review_instructions = updates.reviewInstructions;
    if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;

    // Add activity entry for status changes
    if (updates.status && updates.status !== existing.status) {
      const activity = [...existing.activity, {
        timestamp: new Date().toISOString(),
        action: `Status changed: ${existing.status} → ${updates.status}`,
        by: updates.by || "system"
      }];
      dbUpdates.activity = activity;

      addActivityEvent({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: `Task ${existing.title}: ${existing.status} → ${updates.status}`,
        by_agent: updates.by || "system",
        type: "task",
        task_id: id,
        task_title: existing.title,
      });
    }

    // Add note
    if (updates.addNote) {
      const notes = [...existing.notes, {
        id: crypto.randomUUID(),
        body: updates.addNote.body,
        by: updates.addNote.by || "tyler",
        timestamp: new Date().toISOString(),
      }];
      dbUpdates.notes = notes;
    }

    // Add activity entry
    if (updates.addActivity) {
      const activity = [...existing.activity, {
        timestamp: new Date().toISOString(),
        action: updates.addActivity.action,
        by: updates.addActivity.by || "astra",
      }];
      dbUpdates.activity = activity;
    }

    const updated = updateTask(id, dbUpdates as Partial<import("@/lib/db").DbTask>);
    return NextResponse.json({ task: updated });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing task id" }, { status: 400 });
    
    const deleted = deleteTask(id);
    if (!deleted) return NextResponse.json({ error: "Task not found" }, { status: 404 });
    
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
