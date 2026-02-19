import { getAllContent } from "@/lib/db";
import { ContentPipeline } from "./content-pipeline";

export default function ContentPage() {
  const items = getAllContent();
  const formatted = items.map(c => ({
    id: c.id,
    title: c.title,
    body: c.body,
    platform: c.platform as "X" | "Reddit" | "Blog",
    stage: c.stage as "idea" | "draft" | "review" | "approved" | "posted",
    createdAt: c.created_at,
    updatedAt: c.updated_at,
  }));

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Content Pipeline</h2>
        <p className="text-sm text-muted-foreground">Draft → Review → Approved → Posted</p>
      </div>
      <ContentPipeline initialItems={formatted} />
    </main>
  );
}
