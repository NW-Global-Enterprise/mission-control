import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";

export async function GET() {
  try {
    const client = getConvexClient();
    const events = await client.query(api.calendar.list);
    return NextResponse.json({
      events: events.map((e) => ({
        id: e.eventId,
        date: e.date,
        time: e.time,
        title: e.title,
        type: e.type,
        recurring: e.recurring,
        source: e.source,
      })),
    });
  } catch (err) {
    return NextResponse.json({ events: [], error: String(err) }, { status: 200 });
  }
}
