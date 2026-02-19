import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";
import { TASK_COLUMNS } from "@/lib/constants";
import type { TaskStatus } from "@/lib/types";

const allowedStatuses = new Set<TaskStatus>(TASK_COLUMNS.map((column) => column.id));

type TaskPatchBody = {
  status?: TaskStatus;
  description?: string;
  note?: string;
  by?: "astra" | "tyler";
};

export const GET = async (_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> => {
  const { id } = await params;
  try {
    const client = getConvexClient();
    const task = await client.query(api.tasks.getById, { taskId: id });
    if (!task) return NextResponse.json({ error: "task not found" }, { status: 404 });
    return NextResponse.json({ task });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> => {
  const { id } = await params;
  const body = (await request.json()) as TaskPatchBody;

  try {
    const client = getConvexClient();
    const existing = await client.query(api.tasks.getById, { taskId: id });
    if (!existing) return NextResponse.json({ error: "task not found" }, { status: 404 });

    if (body.status) {
      if (!allowedStatuses.has(body.status)) {
        return NextResponse.json({ error: "invalid status" }, { status: 400 });
      }
      const activity = [
        ...existing.activity,
        { timestamp: new Date().toISOString(), action: `Status → ${body.status}`, by: body.by || "tyler" },
      ];
      await client.mutation(api.tasks.update, { taskId: id, status: body.status, activity });
      const updated = await client.query(api.tasks.getById, { taskId: id });
      return NextResponse.json({ task: updated ?? { ...existing, status: body.status, activity } });
    }

    if (typeof body.description === "string" || typeof body.note === "string") {
      const updates: Record<string, unknown> = { taskId: id };
      if (typeof body.description === "string") updates.description = body.description;
      if (typeof body.note === "string") {
        updates.notes = [
          ...existing.notes,
          { id: crypto.randomUUID(), body: body.note, by: body.by || "tyler", timestamp: new Date().toISOString() },
        ];
      }
      await client.mutation(api.tasks.update, updates as { taskId: string; [key: string]: unknown });
      const updated = await client.query(api.tasks.getById, { taskId: id });
      return NextResponse.json({ task: updated });
    }

    return NextResponse.json({ error: "invalid patch payload" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
};

export const DELETE = async (
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> => {
  const { id } = await params;
  try {
    const client = getConvexClient();
    await client.mutation(api.tasks.remove, { taskId: id });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
};
