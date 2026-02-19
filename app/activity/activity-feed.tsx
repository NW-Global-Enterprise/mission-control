"use client";

import { useEffect, useState } from "react";
import { Activity, Bot, Clock, Hammer, Repeat, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ActivityEvent, ActivityEventType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_CONFIG: Record<ActivityEventType, { icon: typeof Activity; color: string; label: string }> = {
  cron: { icon: Repeat, color: "text-blue-400", label: "Cron" },
  build: { icon: Hammer, color: "text-emerald-400", label: "Build" },
  task: { icon: Activity, color: "text-amber-400", label: "Task" },
  deploy: { icon: Zap, color: "text-purple-400", label: "Deploy" },
  system: { icon: Bot, color: "text-zinc-400", label: "System" }
};

const formatTime = (ts: string) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(ts));

const formatDate = (ts: string) =>
  new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(new Date(ts));

const groupByDate = (events: ActivityEvent[]) => {
  const groups: Record<string, ActivityEvent[]> = {};
  for (const evt of events) {
    const key = new Date(evt.timestamp).toDateString();
    if (!groups[key]) groups[key] = [];
    groups[key].push(evt);
  }
  return Object.entries(groups).map(([dateStr, items]) => ({
    date: dateStr,
    label: formatDate(items[0].timestamp),
    events: items
  }));
};

export const ActivityFeed = () => {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/activity")
      .then((r) => r.json())
      .then((data) => setEvents(data.events ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-muted-foreground animate-pulse">Loading activity…</div>;
  }

  const grouped = groupByDate(events);

  if (grouped.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Clock className="mb-3 h-8 w-8 opacity-40" />
        <p className="text-sm">No activity yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {grouped.map((group) => (
        <div key={group.date}>
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {group.label}
          </h3>
          <div className="relative space-y-0 border-l border-white/10 pl-6">
            {group.events.map((evt) => {
              const config = TYPE_CONFIG[evt.type] ?? TYPE_CONFIG.system;
              const Icon = config.icon;
              return (
                <div key={evt.id} className="group relative pb-5">
                  <div className="absolute -left-[25px] top-1 flex h-3 w-3 items-center justify-center rounded-full border border-white/20 bg-card" />
                  <div className="flex items-start gap-3">
                    <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", config.color)} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">{evt.action}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant="default" className="text-[10px]">
                          {config.label}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">
                          by {evt.by} · {formatTime(evt.timestamp)}
                        </span>
                        {evt.taskId && (
                          <span className="text-[10px] text-muted-foreground/60">
                            {evt.taskId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
