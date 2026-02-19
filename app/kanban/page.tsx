import { KanbanBoard } from "@/app/kanban/kanban-board";
import { getAllTasks } from "@/lib/db";
import type { Task, TaskStatus } from "@/lib/types";

type KanbanPageProps = {
  searchParams?: Promise<{ task?: string | string[] }>;
};

const KanbanPage = async ({ searchParams }: KanbanPageProps) => {
  const dbTasks = getAllTasks();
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
    reviewers: t.reviewers,
    completionCriteria: t.completion_criteria || undefined,
    completionEvidence: t.completion_evidence || undefined,
    reviewInstructions: t.review_instructions || undefined,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
    createdBy: t.created_by as "astra" | "tyler",
    activity: t.activity,
  }));
  
  const params = searchParams ? await searchParams : undefined;
  const rawTask = params?.task;
  const focusTaskId = Array.isArray(rawTask) ? rawTask[0] : rawTask;

  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Kanban</h2>
        <p className="text-sm text-muted-foreground">Drag tasks between stages. Click any card for full context.</p>
      </section>
      <KanbanBoard initialTasks={tasks} focusTaskId={focusTaskId} />
    </div>
  );
};

export default KanbanPage;
