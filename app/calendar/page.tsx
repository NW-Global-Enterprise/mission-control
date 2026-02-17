import { CalendarView } from "@/app/calendar/calendar-view";
import { readCalendarEvents } from "@/lib/data";

const CalendarPage = async () => {
  const events = await readCalendarEvents();

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Calendar</h2>
        <p className="text-sm text-muted-foreground">Monthly timeline of cron jobs, Todoist due dates, and custom events.</p>
      </section>

      <CalendarView events={events} />
    </div>
  );
};

export default CalendarPage;
