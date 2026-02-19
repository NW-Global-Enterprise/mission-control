import { NextResponse } from "next/server";
import { getAllContent, createContent, updateContentStage } from "@/lib/db";
import crypto from "node:crypto";

export async function GET() {
  try {
    const items = getAllContent();
    const formatted = items.map(c => ({
      id: c.id,
      title: c.title,
      body: c.body,
      platform: c.platform,
      stage: c.stage,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));
    return NextResponse.json({ items: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();
    const item = {
      id: body.id || crypto.randomUUID(),
      title: body.title || "",
      body: body.body || "",
      platform: body.platform || "X",
      stage: body.stage || "idea",
      created_at: now,
      updated_at: now,
    };
    createContent(item);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.id || !body.stage) {
      return NextResponse.json({ error: "Missing id or stage" }, { status: 400 });
    }
    updateContentStage(body.id, body.stage);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
