import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";

export async function GET() {
  try {
    const client = getConvexClient();
    const events = await client.query(api.activity.list, { limit: 100 });
    const formatted = events.map((e) => ({
      id: e.eventId,
      timestamp: e.timestamp,
      action: e.action,
      by: e.byAgent,
      type: e.type,
      taskId: e.taskId,
      taskTitle: e.taskTitle,
    }));
    return NextResponse.json({ events: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const client = getConvexClient();
    const body = await request.json();
    await client.mutation(api.activity.add, {
      eventId: body.id || crypto.randomUUID(),
      timestamp: body.timestamp || new Date().toISOString(),
      action: body.action,
      byAgent: body.by || body.byAgent || "system",
      type: body.type || "system",
      taskId: body.taskId,
      taskTitle: body.taskTitle,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
