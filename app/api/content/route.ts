import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";

export async function GET() {
  try {
    const client = getConvexClient();
    const items = await client.query(api.content.list);
    const formatted = items.map((c) => ({
      id: c.contentId,
      title: c.title,
      body: c.body,
      platform: c.platform,
      stage: c.stage,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
    return NextResponse.json({ items: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
