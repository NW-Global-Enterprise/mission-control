import { NextResponse } from "next/server";
import { getAllProjects, getAllTasks } from "@/lib/db";

export async function GET() {
  try {
    const projects = getAllProjects();
    const tasks = getAllTasks();
    
    const formatted = projects.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      owner: p.owner,
      status: p.status,
      completionCriteria: p.completion_criteria,
      definitionOfDone: p.definition_of_done,
      strategicRelevance: p.strategic_relevance,
      revenueOrLeverage: p.revenue_or_leverage,
      risks: p.risks,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    }));

    const formattedTasks = tasks.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description,
      project: t.project,
      owner: t.owner,
      status: t.status,
      priority: t.priority,
      tags: t.tags,
      notes: t.notes,
      outputLocation: t.output_location,
      completionCriteria: t.completion_criteria,
      completionEvidence: t.completion_evidence,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      createdBy: t.created_by,
      activity: t.activity,
    }));

    return NextResponse.json({ projects: formatted, tasks: formattedTasks });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
