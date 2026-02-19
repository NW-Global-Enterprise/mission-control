"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ContentPipeline } from "./content-pipeline";
import { convexContentToItem } from "@/lib/convex-helpers";

export default function ContentPage() {
  const rawItems = useQuery(api.content.list);

  if (!rawItems) {
    return (
      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
        <div className="animate-pulse text-muted-foreground py-20 text-center">Loading content…</div>
      </main>
    );
  }

  const items = rawItems.map(convexContentToItem);

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Content Pipeline</h2>
        <p className="text-sm text-muted-foreground">Draft → Review → Approved → Posted</p>
      </div>
      <ContentPipeline initialItems={items} />
    </main>
  );
}
