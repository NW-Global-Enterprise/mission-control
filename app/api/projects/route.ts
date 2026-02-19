import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";

export async function GET() {
  try {
    const client = getConvexClient();
    const projects = await client.query(api.projects.list);
    const formatted = projects.map((p) => ({
      id: p.projectId,
      name: p.name,
      description: p.description,
      owner: p.owner,
      status: p.status,
      completionCriteria: p.completionCriteria,
      definitionOfDone: p.definitionOfDone,
      strategicRelevance: p.strategicRelevance,
      revenueOrLeverage: p.revenueOrLeverage,
      risks: p.risks,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    }));
    return NextResponse.json({ projects: formatted });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
