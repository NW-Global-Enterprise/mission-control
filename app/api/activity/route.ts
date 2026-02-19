import { NextResponse } from "next/server";
import { getRecentActivity, addActivityEvent } from "@/lib/db";
import crypto from "node:crypto";

export async function GET() {
  try {
    const events = getRecentActivity(100);
    const formatted = events.map(e => ({
      id: e.id,
      timestamp: e.timestamp,
      action: e.action,
      by: e.by_agent,
      type: e.type,
      taskId: e.task_id,
      taskTitle: e.task_title,
    }));
    return NextResponse.json({ events: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const event = {
      id: body.id || crypto.randomUUID(),
      timestamp: body.timestamp || new Date().toISOString(),
      action: body.action || "",
      by_agent: body.by || "astra",
      type: body.type || "system",
      task_id: body.taskId || null,
      task_title: body.taskTitle || null,
    };
    addActivityEvent(event);
    return NextResponse.json({ ok: true, event }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
