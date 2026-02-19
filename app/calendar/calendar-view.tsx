"use client";

import { addDays, addWeeks, format, isSameDay, isWithinInterval, parseISO, startOfWeek, subWeeks } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CalendarEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

const CRON_VARIANT_CLASS: Record<string, string> = {
  "cron: morning-brief": "border-cyan-400/40 bg-cyan-500/15 text-cyan-200",
  "cron: afternoon-research": "border-amber-400/40 bg-amber-500/15 text-amber-200",
  "cron: x-intelligence": "border-violet-400/40 bg-violet-500/15 text-violet-200",
  "cron: nightly-work": "border-indigo-400/40 bg-indigo-500/15 text-indigo-200",
  "cron: qmd-refresh": "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
};

const defaultEventClass = "border-border/60 bg-muted/40 text-foreground";

const buildCronEventsForDate = (date: string): CalendarEvent[] => {
  return [
    { date, time: "08:00", title: "Morning Brief", type: "cron", recurring: true, source: "cron: morning-brief" },
    { date, time: "14:00", title: "Afternoon Research", type: "cron", recurring: true, source: "cron: afternoon-research" },
    { date, time: "21:00", title: "X Intelligence Sweep", type: "cron", recurring: true, source: "cron: x-intelligence" },
    { date, time: "23:00", title: "Nightly Autonomous Work", type: "cron", recurring: true, source: "cron: nightly-work" }
  ];
};

const toDisplayTime = (event: CalendarEvent): string => {
  if (!event.time) {
    return "All day";
  }

  return format(parseISO(`${event.date}T${event.time}:00`), "h:mm a");
};

const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const CalendarView = ({ events }: { events: CalendarEvent[] }) => {
  const [weekAnchor, setWeekAnchor] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
  const weekStart = useMemo(() => startOfWeek(weekAnchor), [weekAnchor]);
  const weekEnd = useMemo(() => addDays(weekStart, 6), [weekStart]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);

  const weeklyEvents = useMemo(() => {
    const generatedCron = days.flatMap((day) => buildCronEventsForDate(format(day, "yyyy-MM-dd")));
    const nonCron = events.filter(
      (event) =>
        event.type !== "cron" &&
        isWithinInterval(parseISO(event.date), {
          start: weekStart,
          end: weekEnd
        })
    );

    return [...generatedCron, ...nonCron].sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
  }, [days, events, weekEnd, weekStart]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();

    for (const event of weeklyEvents) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }

    return map;
  }, [weeklyEvents]);

  const selectedDateKey = format(selectedDay, "yyyy-MM-dd");
  const selectedEvents = (eventsByDate.get(selectedDateKey) ?? []).sort((a, b) =>
    (a.time ?? "99:99").localeCompare(b.time ?? "99:99")
  );

  const alwaysRunning = [
    { name: "QMD Index Refresh", schedule: "Every 2 hours", status: "active" },
    { name: "Heartbeat", schedule: "Every ~30 min", status: "active" }
  ];

  return (
    <div className="space-y-4">
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle>
            Week of {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d")}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setWeekAnchor((value) => subWeeks(value, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const today = new Date();
                setWeekAnchor(today);
                setSelectedDay(today);
              }}
            >
              Today
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setWeekAnchor((value) => addWeeks(value, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-7">
            {days.map((day, index) => {
              const key = format(day, "yyyy-MM-dd");
              const dayEvents = eventsByDate.get(key) ?? [];
              const isActive = isSameDay(day, selectedDay);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "min-h-[260px] rounded-xl border p-3 text-left transition",
                    isActive ? "border-primary/70 bg-primary/10" : "border-border/60 bg-muted/20 hover:border-primary/40"
                  )}
                >
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{weekDays[index]}</p>
                  <p className="text-sm font-semibold">{format(day, "MMM d")}</p>
                  <div className="mt-3 space-y-1.5">
                    {dayEvents.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No events</p>
                    ) : (
                      dayEvents.map((event) => (
                        <div
                          key={`${event.date}-${event.time ?? "all-day"}-${event.title}`}
                          className={cn(
                            "rounded-md border px-2 py-1 text-[11px] leading-tight",
                            event.type === "cron" ? CRON_VARIANT_CLASS[event.source ?? ""] ?? defaultEventClass : defaultEventClass
                          )}
                        >
                          <p className="font-medium">{event.title}</p>
                          <p className="opacity-90">{toDisplayTime(event)}</p>
                        </div>
                      ))
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{format(selectedDay, "EEEE, MMMM d")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {selectedEvents.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
              No scheduled items for this day.
            </p>
          ) : (
            selectedEvents.map((event) => (
              <div key={`${event.date}-${event.time ?? "all-day"}-${event.title}`} className="rounded-lg border border-border/70 px-3 py-2">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">{event.title}</p>
                  <Badge variant={event.type === "cron" ? "info" : event.type === "task" ? "warning" : "default"}>{event.type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{toDisplayTime(event)}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>

    <Card className="border-white/10">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Always Running
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        {alwaysRunning.map((item) => (
          <div key={item.name} className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-medium">{item.name}</span>
            <span className="text-xs text-muted-foreground">({item.schedule})</span>
          </div>
        ))}
      </CardContent>
    </Card>
    </div>
  );
};
