import { NextResponse } from "next/server";
import { createTask, readTasks } from "@/lib/data";

type CreateTaskRequest = {
  title?: string;
  description?: string;
  tags?: string[];
  project?: string;
  owner?: "astra" | "tyler";
  outputLocation?: string;
  reviewers?: string[];
  createdBy?: "astra" | "tyler";
};

export const GET = async (): Promise<NextResponse> => {
  const tasks = await readTasks();
  return NextResponse.json({ tasks });
};

export const POST = async (request: Request): Promise<NextResponse> => {
  const body = (await request.json()) as CreateTaskRequest;

  const title = body.title?.trim();
  const description = body.description?.trim();
  const tags = Array.isArray(body.tags)
    ? body.tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0)
    : [];

  if (!title || !description) {
    return NextResponse.json({ error: "title and description are required" }, { status: 400 });
  }

  const task = await createTask({
    title,
    description,
    tags,
    project: body.project,
    owner: body.owner,
    outputLocation: body.outputLocation,
    reviewers: body.reviewers,
    createdBy: body.createdBy
  });

  return NextResponse.json({ task }, { status: 201 });
};
