import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const calendarPath = path.join(process.cwd(), "data", "calendar.json");

type CalendarEvent = {
  id: string;
  title: string;
  time: string;
  type: "cron" | "task" | "milestone";
  recurring?: boolean;
};

type CalendarPayload = {
  events: CalendarEvent[];
};

const readCalendar = async (): Promise<CalendarPayload | null> => {
  try {
    const file = await fs.readFile(calendarPath, "utf-8");
    return JSON.parse(file) as CalendarPayload;
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  const data = await readCalendar();
  if (!data) {
    return NextResponse.json({ events: [] });
  }
  return NextResponse.json(data);
};
