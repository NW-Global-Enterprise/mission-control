import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const STATUS_PATH = path.join(process.cwd(), "data", "agent-status.json");

export async function GET() {
  try {
    if (!fs.existsSync(STATUS_PATH)) {
      return NextResponse.json({ error: "No status file" }, { status: 404 });
    }
    const data = JSON.parse(fs.readFileSync(STATUS_PATH, "utf-8"));
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const updates = await request.json();
    let current: Record<string, unknown> = {};
    
    if (fs.existsSync(STATUS_PATH)) {
      current = JSON.parse(fs.readFileSync(STATUS_PATH, "utf-8"));
    }

    // Deep merge agents
    if (updates.agents) {
      const agents = (current.agents || {}) as Record<string, unknown>;
      for (const [key, val] of Object.entries(updates.agents)) {
        agents[key] = { ...(agents[key] as Record<string, unknown> || {}), ...(val as Record<string, unknown>) };
      }
      current.agents = agents;
    }

    // Merge coordination
    if (updates.coordination) {
      current.coordination = { ...(current.coordination as Record<string, unknown> || {}), ...updates.coordination };
    }

    // Merge stats
    if (updates.todayStats) {
      current.todayStats = { ...(current.todayStats as Record<string, unknown> || {}), ...updates.todayStats };
    }

    fs.writeFileSync(STATUS_PATH, JSON.stringify(current, null, 2));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
