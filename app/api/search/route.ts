import { NextResponse } from "next/server";
import { getConvexClient } from "@/lib/convex-server";
import { api } from "@/convex/_generated/api";

export const GET = async (request: Request): Promise<NextResponse> => {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  try {
    const client = getConvexClient();
    const tasks = await client.query(api.tasks.list);

    const results = tasks
      .map((t) => {
        const haystack = `${t.title} ${t.description} ${t.tags.join(" ")}`.toLowerCase();
        if (query && !haystack.includes(query)) {
          const words = query.split(/\s+/);
          const hits = words.filter((w) => haystack.includes(w)).length;
          if (hits === 0) return null;
        }
        return {
          id: t.taskId,
          title: t.title,
          subtitle: `${t.status} · ${t.tags.join(", ") || "No tags"}`,
          href: `/kanban?task=${t.taskId}`,
          type: "task" as const,
          snippet: t.description.slice(0, 140),
        };
      })
      .filter(Boolean)
      .slice(0, 15);

    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json({ results: [], error: String(err) }, { status: 200 });
  }
};
