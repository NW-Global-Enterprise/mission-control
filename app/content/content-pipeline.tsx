"use client";

import { formatDistanceToNow } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ContentItem, ContentPlatform, ContentStage, ContentPayload } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONTENT_COLUMNS: Array<{ id: ContentStage; title: string; color: string }> = [
  { id: "idea", title: "Idea", color: "bg-violet-500" },
  { id: "draft", title: "Draft", color: "bg-blue-500" },
  { id: "review", title: "Review", color: "bg-amber-500" },
  { id: "approved", title: "Approved", color: "bg-emerald-500" },
  { id: "posted", title: "Posted", color: "bg-cyan-500" }
];

const platformVariant: Record<ContentPlatform, "info" | "warning" | "default"> = {
  X: "info",
  Reddit: "warning",
  Blog: "default"
};

// Template expansions for generating drafts from ideas
const generateDraftFromIdea = (title: string, body: string, platform: ContentPlatform): string => {
  const templates: Record<ContentPlatform, (t: string, b: string) => string> = {
    X: (t, b) => `🧵 Thread: ${t}\n\n${b}\n\n1/\n${b}\n\n2/\nHere's what we learned building this:\n\n3/\nThe key insight: small iterations beat big plans.\n\n4/\nWant to see more? Check our portfolio at clawdnw.github.io/portfolio\n\n#${t.split(' ').slice(0, 3).join('')}`,
    Reddit: (t, b) => `## ${t}\n\n${b}\n\n---\n\n**What I built:**\n${b}\n\n**Why this matters:**\nEvery solo founder needs systems that compound. This is one of them.\n\n**Tech stack:**\n- Next.js 15 + TypeScript\n- Tailwind CSS (dark theme)\n- File-based JSON storage\n\n**Portfolio:** https://clawdnw.github.io/portfolio\n\nHappy to answer questions!`,
    Blog: (t, b) => `# ${t}\n\n${b}\n\n## The Problem\n\nEvery solo operator faces the same challenge: how do you scale without hiring?\n\n## The Solution\n\n${b}\n\n## Key Takeaways\n\n1. Start with the output you want, not the tools you have\n2. Build systems that compound, not just complete tasks\n3. Ship fast, iterate faster\n\n## What's Next\n\nWe're continuing to build tools for the solo operator. Follow along at our portfolio.\n\n---\n\n*Built by NW Global Enterprise*`
  };
  
  return templates[platform](title, body);
};

type ContentResponse = ContentPayload & { error?: string };

export const ContentPipeline = ({ initialItems }: { initialItems?: ContentItem[] }) => {
  const [items, setItems] = useState<ContentItem[]>(initialItems || []);
  const [loading, setLoading] = useState(!initialItems);
  const [error, setError] = useState<string | null>(null);
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newPlatform, setNewPlatform] = useState<ContentPlatform>("X");
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadItems = async (): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/content", { signal: controller.signal });
        const payload = (await response.json()) as ContentResponse;
        if (!response.ok) {
          throw new Error(payload.error ?? "Unable to load content.");
        }

        setItems(payload.items);
      } catch (loadError) {
        if (controller.signal.aborted) {
          return;
        }
        setError(loadError instanceof Error ? loadError.message : "Unable to load content.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadItems();
    return () => controller.abort();
  }, []);

  const grouped = useMemo(
    () =>
      CONTENT_COLUMNS.map((column) => ({
        ...column,
        items: items
          .filter((item) => item.stage === column.id)
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      })),
    [items]
  );

  const onMoveItem = async (stage: ContentStage): Promise<void> => {
    if (!dragItemId) {
      return;
    }

    const target = items.find((item) => item.id === dragItemId);
    if (!target || target.stage === stage) {
      setDragItemId(null);
      return;
    }

    const original = items;
    const optimistic = items.map((item) =>
      item.id === dragItemId ? { ...item, stage, updatedAt: new Date().toISOString() } : item
    );
    setItems(optimistic);
    setError(null);

    try {
      const response = await fetch("/api/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: dragItemId, stage })
      });
      const payload = (await response.json()) as { item?: ContentItem; error?: string };
      if (!response.ok || !payload.item) {
        throw new Error(payload.error ?? "Unable to move item.");
      }
      setItems((current) => current.map((item) => (item.id === payload.item?.id ? payload.item : item)));
    } catch (moveError) {
      setItems(original);
      setError(moveError instanceof Error ? moveError.message : "Unable to move item.");
    } finally {
      setDragItemId(null);
    }
  };

  const onCreateItem = async (): Promise<void> => {
    const title = newTitle.trim();
    const body = newBody.trim();

    if (!title || !body) {
      setError("Title and body are required.");
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, platform: newPlatform })
      });
      const payload = (await response.json()) as { item?: ContentItem; error?: string };
      if (!response.ok || !payload.item) {
        throw new Error(payload.error ?? "Unable to create item.");
      }
      setItems((current) => [payload.item as ContentItem, ...current]);
      setNewTitle("");
      setNewBody("");
      setNewPlatform("X");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create item.");
    } finally {
      setCreating(false);
    }
  };

  const onGenerateDraft = async (item: ContentItem): Promise<void> => {
    setGeneratingId(item.id);
    setError(null);

    const generatedBody = generateDraftFromIdea(item.title, item.body, item.platform);

    try {
      const response = await fetch(`/api/content/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: "draft", body: generatedBody })
      });
      const payload = (await response.json()) as { item?: ContentItem; error?: string };
      if (!response.ok || !payload.item) {
        throw new Error(payload.error ?? "Unable to generate draft.");
      }
      setItems((current) => current.map((i) => (i.id === payload.item?.id ? payload.item : i)));
    } catch (genError) {
      setError(genError instanceof Error ? genError.message : "Unable to generate draft.");
    } finally {
      setGeneratingId(null);
    }
  };

  const onDeleteItem = async (id: string): Promise<void> => {
    setDeletingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const payload = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Unable to delete item.");
      }
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (delError) {
      setError(delError instanceof Error ? delError.message : "Unable to delete item.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Pipeline Summary */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Pipeline:</span>
        {grouped.map((column, idx) => (
          <div key={column.id} className="flex items-center gap-1.5">
            <div className={cn("h-2 w-2 rounded-full", column.color)} />
            <span className="font-medium">{column.items.length}</span>
            {idx < grouped.length - 1 && <span className="text-muted-foreground mx-1">→</span>}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Content Item</CardTitle>
          <CardDescription>Add a new idea and send it into the pipeline.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-[1fr_170px_auto]">
          <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Post title" />
          <select
            className="h-10 rounded-md border border-border bg-muted/40 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            value={newPlatform}
            onChange={(event) => setNewPlatform(event.target.value as ContentPlatform)}
          >
            <option value="X">X</option>
            <option value="Reddit">Reddit</option>
            <option value="Blog">Blog</option>
          </select>
          <Button onClick={() => void onCreateItem()} disabled={creating}>
            {creating ? "Creating…" : "Create"}
          </Button>
          <Textarea
            className="md:col-span-3"
            value={newBody}
            onChange={(event) => setNewBody(event.target.value)}
            placeholder="Body / draft content"
          />
        </CardContent>
      </Card>

      {error ? <p className="rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p> : null}
      {loading ? <p className="text-sm text-muted-foreground">Loading content pipeline…</p> : null}

      <div className="grid gap-4 xl:grid-cols-5">
        {grouped.map((column) => (
          <Card
            key={column.id}
            className="min-h-[420px]"
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => void onMoveItem(column.id)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn("h-2.5 w-2.5 rounded-full", column.color)} />
                  <CardTitle className="text-base">{column.title}</CardTitle>
                </div>
                <Badge variant="default">{column.items.length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {!loading && column.items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-6 text-xs text-muted-foreground">
                  No items in {column.title.toLowerCase()}.
                </p>
              ) : null}

              {column.items.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragItemId(item.id)}
                  className={cn(
                    "group rounded-xl border border-border/70 bg-background/70 p-3 transition-all duration-300",
                    "hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-[0_14px_34px_-20px_rgba(91,126,255,0.8)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-tight">{item.title}</p>
                    <Badge variant={platformVariant[item.platform]} className="shrink-0">{item.platform}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">{item.body}</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Updated {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}
                  </p>
                  
                  {/* Action Buttons */}
                  <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.stage === "idea" && (
                      <Button
                        size="sm"
                        variant="default"
                        className="h-7 text-xs"
                        onClick={() => void onGenerateDraft(item)}
                        disabled={generatingId === item.id}
                      >
                        {generatingId === item.id ? "Generating…" : "Generate Draft"}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      onClick={() => void onDeleteItem(item.id)}
                      disabled={deletingId === item.id}
                    >
                      {deletingId === item.id ? "Deleting…" : "Delete"}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
