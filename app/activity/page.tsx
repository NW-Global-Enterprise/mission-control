"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ActivityFeed } from "./activity-feed";
import { convexActivityToEvent } from "@/lib/convex-helpers";

export default function ActivityPage() {
  const rawEvents = useQuery(api.activity.list, { limit: 100 });

  if (!rawEvents) {
    return (
      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
        <div className="animate-pulse text-muted-foreground py-20 text-center">Loading activity…</div>
      </main>
    );
  }

  const events = rawEvents.map(convexActivityToEvent);

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Activity</h2>
        <p className="text-sm text-muted-foreground">System events and task updates</p>
      </div>
      <ActivityFeed initialEvents={events} />
    </main>
  );
}
