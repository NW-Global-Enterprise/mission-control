import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import type { ContentItem, ContentPayload, ContentPlatform, ContentStage } from "@/lib/types";

const contentFilePath = path.join(process.cwd(), "data", "content.json");
const stages: ContentStage[] = ["idea", "draft", "review", "approved", "posted"];
const platforms: ContentPlatform[] = ["X", "Reddit", "Blog"];

type CreateContentBody = {
  title?: string;
  body?: string;
  platform?: ContentPlatform;
  stage?: ContentStage;
};

type UpdateContentBody = {
  id?: string;
  stage?: ContentStage;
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

export const GET = async (): Promise<NextResponse> => {
  const items = await readContent();
  return NextResponse.json({ items: items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()) });
};

export const POST = async (request: Request): Promise<NextResponse> => {
  const body = (await request.json()) as CreateContentBody;
  const title = body.title?.trim();
  const contentBody = body.body?.trim();
  const platform = body.platform;
  const stage = body.stage ?? "idea";

  if (!title || !contentBody) {
    return NextResponse.json({ error: "title and body are required" }, { status: 400 });
  }

  if (!platform || !platforms.includes(platform)) {
    return NextResponse.json({ error: "invalid platform" }, { status: 400 });
  }

  if (!stages.includes(stage)) {
    return NextResponse.json({ error: "invalid stage" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const item: ContentItem = {
    id: crypto.randomUUID(),
    title,
    body: contentBody,
    platform,
    stage,
    createdAt: now,
    updatedAt: now
  };

  const items = await readContent();
  items.unshift(item);
  await writeContent(items);
  return NextResponse.json({ item }, { status: 201 });
};

export const PATCH = async (request: Request): Promise<NextResponse> => {
  const body = (await request.json()) as UpdateContentBody;

  if (!body.id || !body.stage) {
    return NextResponse.json({ error: "id and stage are required" }, { status: 400 });
  }

  if (!stages.includes(body.stage)) {
    return NextResponse.json({ error: "invalid stage" }, { status: 400 });
  }

  const items = await readContent();
  const item = items.find((entry) => entry.id === body.id);

  if (!item) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }

  item.stage = body.stage;
  item.updatedAt = new Date().toISOString();

  await writeContent(items);
  return NextResponse.json({ item });
};
