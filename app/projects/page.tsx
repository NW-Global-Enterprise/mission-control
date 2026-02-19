import { getAllProjects, getAllTasks } from "@/lib/db";
import { ProjectsView } from "./projects-view";
import type { Project, Task, TaskStatus } from "@/lib/types";

export default function ProjectsPage() {
  const dbProjects = getAllProjects();
  const dbTasks = getAllTasks();

  const projects: Project[] = dbProjects.map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    owner: p.owner as "astra" | "tyler",
    status: p.status as "active" | "paused" | "complete",
    completionCriteria: p.completion_criteria,
    definitionOfDone: p.definition_of_done,
    strategicRelevance: p.strategic_relevance,
    revenueOrLeverage: p.revenue_or_leverage || undefined,
    risks: p.risks,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }));

  const tasks: Task[] = dbTasks.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description,
    project: t.project,
    owner: t.owner as "astra" | "tyler",
    status: t.status as TaskStatus,
    priority: (t.priority || "medium") as Task["priority"],
    tags: t.tags,
    notes: t.notes.map(n => ({ id: n.id, body: n.body, by: n.by as "astra" | "tyler", timestamp: n.timestamp })),
    outputLocation: t.output_location || undefined,
    completionCriteria: t.completion_criteria || undefined,
    completionEvidence: t.completion_evidence || undefined,
    reviewers: t.reviewers,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
    createdBy: t.created_by as "astra" | "tyler",
    activity: t.activity,
  }));

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Projects</h2>
        <p className="text-sm text-muted-foreground">Strategic initiatives with completion criteria tracking</p>
      </div>
      <ProjectsView projects={projects} tasks={tasks} />
    </main>
  );
}
