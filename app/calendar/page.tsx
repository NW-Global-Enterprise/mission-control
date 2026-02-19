import { CalendarView } from "@/app/calendar/calendar-view";
import { getAllCalendarEvents } from "@/lib/db";

const CalendarPage = async () => {
  const dbEvents = getAllCalendarEvents();
  const events = dbEvents.map(e => ({
    date: e.date,
    time: e.time ?? undefined,
    title: e.title,
    type: e.type as "cron" | "task" | "event",
    recurring: e.recurring,
    source: e.source ?? undefined,
  }));

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Calendar</h2>
        <p className="text-sm text-muted-foreground">Cron jobs, deadlines, and scheduled events.</p>
      </section>
      <CalendarView events={events} />
    </div>
  );
};

export default CalendarPage;
