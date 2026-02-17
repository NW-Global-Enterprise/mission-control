"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CalendarEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

const eventVariant: Record<CalendarEvent["type"], "info" | "warning" | "default"> = {
  cron: "info",
  task: "warning",
  event: "default"
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const CalendarView = ({ events }: { events: CalendarEvent[] }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  const eventMap = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();

    for (const event of events) {
      const key = event.date;
      const list = map.get(key) ?? [];
      list.push(event);
      map.set(key, list);
    }

    return map;
  }, [events]);

  const selectedEvents = eventMap.get(format(selectedDay, "yyyy-MM-dd")) ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle>{format(currentMonth, "MMMM yyyy")}</CardTitle>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCurrentMonth((month) => subMonths(month, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(new Date())}>Today</Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentMonth((month) => addMonths(month, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2 text-center text-xs text-muted-foreground">
            {weekDays.map((day) => (
              <p key={day} className="py-1">{day}</p>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayEvents = eventMap.get(key) ?? [];
              const inMonth = isSameMonth(day, currentMonth);
              const isActive = isSameDay(day, selectedDay);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "min-h-24 rounded-lg border border-border p-2 text-left transition",
                    inMonth ? "bg-card/40" : "bg-muted/20 text-muted-foreground/70",
                    isActive ? "border-primary" : "hover:border-primary/50"
                  )}
                >
                  <p className="text-sm font-medium">{format(day, "d")}</p>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <p key={`${event.title}-${event.time ?? ""}`} className="truncate text-[11px] text-muted-foreground">
                        {event.time ? `${event.time} ` : ""}{event.title}
                      </p>
                    ))}
                    {dayEvents.length > 2 ? <p className="text-[10px] text-muted-foreground">+{dayEvents.length - 2} more</p> : null}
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
              No tasks, cron jobs, or events on this day.
            </p>
          ) : (
            selectedEvents
              .sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"))
              .map((event) => (
                <div key={`${event.title}-${event.time ?? ""}`} className="rounded-lg border border-border/70 px-3 py-2">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{event.title}</p>
                    <Badge variant={eventVariant[event.type]}>{event.type}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {event.time ? format(parseISO(`${event.date}T${event.time}:00`), "h:mm a") : "All day"}
                  </p>
                </div>
              ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};
