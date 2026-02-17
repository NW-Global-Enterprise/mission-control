import { NextResponse } from "next/server";
import { deleteTask, readTasks, updateTaskDetails, updateTaskStatus } from "@/lib/data";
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
  const tasks = await readTasks();
  const task = tasks.find((entry) => entry.id === id);

  if (!task) {
    return NextResponse.json({ error: "task not found" }, { status: 404 });
  }

  return NextResponse.json({ task });
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> => {
  const { id } = await params;
  const body = (await request.json()) as TaskPatchBody;

  if (body.status) {
    if (!allowedStatuses.has(body.status)) {
      return NextResponse.json({ error: "invalid status" }, { status: 400 });
    }

    const task = await updateTaskStatus(id, body.status);

    if (!task) {
      return NextResponse.json({ error: "task not found" }, { status: 404 });
    }

    return NextResponse.json({ task });
  }

  if (typeof body.description === "string" || typeof body.note === "string") {
    if (typeof body.description === "string" && body.description.trim().length === 0) {
      return NextResponse.json({ error: "description cannot be empty" }, { status: 400 });
    }

    const task = await updateTaskDetails({
      taskId: id,
      description: body.description,
      note: body.note,
      by: body.by
    });

    if (!task) {
      return NextResponse.json({ error: "task not found" }, { status: 404 });
    }

    return NextResponse.json({ task });
  }

  return NextResponse.json({ error: "invalid patch payload" }, { status: 400 });
};

export const DELETE = async (
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> => {
  const { id } = await params;
  const deleted = await deleteTask(id);

  if (!deleted) {
    return NextResponse.json({ error: "task not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
};
