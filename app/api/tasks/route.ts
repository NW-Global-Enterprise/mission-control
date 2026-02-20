import { NextRequest, NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";
import { isDemoModeServer, sanitizeTask } from "@/lib/privacy";

export async function GET(request: NextRequest) {
  try {
    const client = getConvexClient();
    const tasks = await client.query(api.tasks.list);
    const demoMode = isDemoModeServer(request);
    
    const formatted = tasks.map((t) => {
      const task = {
        id: t.taskId,
        title: t.title,
        description: t.description,
        project: t.project,
        owner: t.owner,
        status: t.status,
        priority: t.priority,
        tags: t.tags,
        notes: t.notes,
        outputLocation: t.outputLocation,
        reviewers: t.reviewers,
        completionCriteria: t.completionCriteria,
        completionEvidence: t.completionEvidence,
        reviewInstructions: t.reviewInstructions,
        dueDate: t.dueDate,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        createdBy: t.createdBy,
        activity: t.activity,
      };
      return demoMode ? sanitizeTask(task) : task;
    });
    
    return NextResponse.json({ tasks: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const client = getConvexClient();
    const body = await request.json();

    // Generate task ID
    const allTasks = await client.query(api.tasks.list);
    const maxNum = allTasks.reduce((max, t) => {
      const match = t.taskId.match(/^t-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    const newId = `t-${maxNum + 1}`;

    await client.mutation(api.tasks.create, {
      taskId: newId,
      title: body.title || "Untitled Task",
      description: body.description || "",
      project: body.project || "",
      owner: body.owner || "astra",
      status: body.status || "not-started",
      priority: body.priority || "medium",
      tags: body.tags || [],
      outputLocation: body.outputLocation,
      reviewers: body.reviewers || [],
      completionCriteria: body.completionCriteria,
      dueDate: body.dueDate,
      createdBy: body.createdBy || "tyler",
    });

    // Log activity
    await client.mutation(api.activity.add, {
      eventId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action: `Created task: ${body.title || "Untitled Task"}`,
      byAgent: body.createdBy || "tyler",
      type: "task",
      taskId: newId,
      taskTitle: body.title || "Untitled Task",
    });

    return NextResponse.json({ task: { id: newId, ...body } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const client = getConvexClient();
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "Missing task id" }, { status: 400 });

    const existing = await client.query(api.tasks.getById, { taskId: id });
    if (!existing) return NextResponse.json({ error: "Task not found" }, { status: 404 });

    const patch: Record<string, unknown> = { taskId: id };
    if (updates.title !== undefined) patch.title = updates.title;
    if (updates.description !== undefined) patch.description = updates.description;
    if (updates.project !== undefined) patch.project = updates.project;
    if (updates.owner !== undefined) patch.owner = updates.owner;
    if (updates.status !== undefined) patch.status = updates.status;
    if (updates.priority !== undefined) patch.priority = updates.priority;
    if (updates.tags !== undefined) patch.tags = updates.tags;
    if (updates.outputLocation !== undefined) patch.outputLocation = updates.outputLocation;
    if (updates.reviewers !== undefined) patch.reviewers = updates.reviewers;
    if (updates.completionCriteria !== undefined) patch.completionCriteria = updates.completionCriteria;
    if (updates.completionEvidence !== undefined) patch.completionEvidence = updates.completionEvidence;
    if (updates.reviewInstructions !== undefined) patch.reviewInstructions = updates.reviewInstructions;
    if (updates.dueDate !== undefined) patch.dueDate = updates.dueDate;

    // Handle status change activity
    if (updates.status && updates.status !== existing.status) {
      const activity = [
        ...existing.activity,
        {
          timestamp: new Date().toISOString(),
          action: `Status changed: ${existing.status} → ${updates.status}`,
          by: updates.by || "system",
        },
      ];
      patch.activity = activity;

      await client.mutation(api.activity.add, {
        eventId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action: `Task ${existing.title}: ${existing.status} → ${updates.status}`,
        byAgent: updates.by || "system",
        type: "task",
        taskId: id,
        taskTitle: existing.title,
      });
    }

    // Handle add note
    if (updates.addNote) {
      const notes = [
        ...existing.notes,
        {
          id: crypto.randomUUID(),
          body: updates.addNote.body,
          by: updates.addNote.by || "tyler",
          timestamp: new Date().toISOString(),
        },
      ];
      patch.notes = notes;
    }

    // Handle add activity
    if (updates.addActivity) {
      const activity = [
        ...existing.activity,
        {
          timestamp: new Date().toISOString(),
          action: updates.addActivity.action,
          by: updates.addActivity.by || "astra",
        },
      ];
      patch.activity = activity;
    }

    await client.mutation(api.tasks.update, patch as { taskId: string; [key: string]: unknown });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const client = getConvexClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing task id" }, { status: 400 });

    await client.mutation(api.tasks.remove, { taskId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
