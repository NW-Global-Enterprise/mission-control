import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import type { ContentItem, ContentPayload, ContentStage } from "@/lib/types";

const contentFilePath = path.join(process.cwd(), "data", "content.json");
const stages: ContentStage[] = ["idea", "draft", "review", "approved", "posted"];

type UpdateContentBody = {
  stage?: ContentStage;
  title?: string;
  body?: string;
};

const readContent = async (): Promise<ContentItem[]> => {
  try {
    const file = await fs.readFile(contentFilePath, "utf-8");
    const parsed = JSON.parse(file) as ContentPayload;
    return Array.isArray(parsed.items) ? parsed.items : [];
  } catch {
    return [];
  }
};

const writeContent = async (items: ContentItem[]): Promise<void> => {
  await fs.mkdir(path.dirname(contentFilePath), { recursive: true });
  await fs.writeFile(contentFilePath, JSON.stringify({ items }, null, 2), "utf-8");
};

export const GET = async (_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> => {
  const { id } = await params;
  const items = await readContent();
  const item = items.find((entry) => entry.id === id);
  
  if (!item) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }
  
  return NextResponse.json({ item });
};

export const PATCH = async (request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> => {
  const { id } = await params;
  const body = (await request.json()) as UpdateContentBody;

  const items = await readContent();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }

  if (body.stage && !stages.includes(body.stage)) {
    return NextResponse.json({ error: "invalid stage" }, { status: 400 });
  }

  if (body.title !== undefined) item.title = body.title;
  if (body.body !== undefined) item.body = body.body;
  if (body.stage !== undefined) item.stage = body.stage;
  item.updatedAt = new Date().toISOString();

  await writeContent(items);
  return NextResponse.json({ item });
};

export const DELETE = async (_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> => {
  const { id } = await params;
  const items = await readContent();
  const index = items.findIndex((entry) => entry.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }

  items.splice(index, 1);
  await writeContent(items);
  return NextResponse.json({ success: true });
};
