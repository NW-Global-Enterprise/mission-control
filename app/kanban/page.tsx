"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { KanbanBoard } from "@/app/kanban/kanban-board";
import { convexTaskToTask } from "@/lib/convex-helpers";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function KanbanContent() {
  const searchParams = useSearchParams();
  const focusTaskId = searchParams.get("task") ?? undefined;
  const rawTasks = useQuery(api.tasks.list);

  if (!rawTasks) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse text-muted-foreground">Loading tasks…</div>
      </div>
    );
  }

  const tasks = rawTasks.map(convexTaskToTask);

  return <KanbanBoard initialTasks={tasks} focusTaskId={focusTaskId} />;
}

export default function KanbanPage() {
  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Kanban</h2>
        <p className="text-sm text-muted-foreground">Drag tasks between stages. Click any card for full context.</p>
      </section>
      <Suspense fallback={<div className="animate-pulse text-muted-foreground py-20 text-center">Loading…</div>}>
        <KanbanContent />
      </Suspense>
    </div>
  );
}
