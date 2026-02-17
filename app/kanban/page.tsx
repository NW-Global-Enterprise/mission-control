import { KanbanBoard } from "@/app/kanban/kanban-board";
import { readTasks } from "@/lib/data";

type KanbanPageProps = {
  searchParams?: Promise<{ task?: string | string[] }>;
};

const KanbanPage = async ({ searchParams }: KanbanPageProps) => {
  const tasks = await readTasks();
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
