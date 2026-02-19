import { getRecentActivity } from "@/lib/db";
import { ActivityFeed } from "./activity-feed";

export default function ActivityPage() {
  const events = getRecentActivity(100);
  const formatted = events.map(e => ({
    id: e.id,
    timestamp: e.timestamp,
    action: e.action,
    by: e.by_agent,
    type: e.type as "cron" | "build" | "task" | "deploy" | "system",
    taskId: e.task_id ?? undefined,
    taskTitle: e.task_title ?? undefined,
  }));

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Activity</h2>
        <p className="text-sm text-muted-foreground">System events and task updates</p>
      </div>
      <ActivityFeed initialEvents={formatted} />
    </main>
  );
}
