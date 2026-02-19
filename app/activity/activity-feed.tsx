"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type ActivityEvent = {
  id: string;
  timestamp: string;
  action: string;
  by: string;
  type: "cron" | "build" | "task" | "deploy" | "system";
  taskId?: string;
  taskTitle?: string;
};

const typeConfig: Record<string, { color: string; icon: string; variant: "default" | "success" | "warning" | "danger" | "info" }> = {
  cron: { color: "text-violet-400", icon: "⏰", variant: "default" },
  build: { color: "text-emerald-400", icon: "🔨", variant: "success" },
  task: { color: "text-blue-400", icon: "📋", variant: "info" },
  deploy: { color: "text-amber-400", icon: "🚀", variant: "warning" },
  system: { color: "text-zinc-400", icon: "⚙️", variant: "default" },
};

function groupByDate(events: ActivityEvent[]): Record<string, ActivityEvent[]> {
  const groups: Record<string, ActivityEvent[]> = {};
  for (const e of events) {
    const date = e.timestamp.split("T")[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(e);
  }
  return groups;
}

export function ActivityFeed({ initialEvents }: { initialEvents: ActivityEvent[] }) {
  const [events, setEvents] = useState(initialEvents);

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/activity");
        if (res.ok) {
          const data = await res.json();
          setEvents(data.events);
        }
      } catch { /* silent */ }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const grouped = groupByDate(events);
  const dates = Object.keys(grouped).sort().reverse();

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No activity recorded yet. Events will appear here as tasks are created, built, and deployed.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {dates.map(date => (
        <div key={date}>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">{date}</h3>
          <div className="space-y-2">
            {grouped[date].map(event => {
              const config = typeConfig[event.type] || typeConfig.system;
              return (
                <div
                  key={event.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/10 px-4 py-3 transition-colors hover:bg-muted/20"
                >
                  <span className="mt-0.5 text-base">{config.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{event.action}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{event.by}</span>
                      <span>·</span>
                      <span>{formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}</span>
                      {event.taskId && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-[10px]">{event.taskId}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Badge variant={config.variant} className="shrink-0 text-[10px]">
                    {event.type}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
