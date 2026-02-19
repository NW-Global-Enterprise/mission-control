"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CalendarView } from "@/app/calendar/calendar-view";
import { convexCalendarToEvent } from "@/lib/convex-helpers";

export default function CalendarPage() {
  const rawEvents = useQuery(api.calendar.list);

  if (!rawEvents) {
    return (
      <div className="space-y-5 page-transition">
        <div className="animate-pulse text-muted-foreground py-20 text-center">Loading calendar…</div>
      </div>
    );
  }

  const events = rawEvents.map(convexCalendarToEvent);

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Calendar</h2>
        <p className="text-sm text-muted-foreground">Cron jobs, deadlines, and scheduled events.</p>
      </section>
      <CalendarView events={events} />
    </div>
  );
}
