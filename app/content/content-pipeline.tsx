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

const CONTENT_COLUMNS: Array<{ id: ContentStage; title: string }> = [
  { id: "idea", title: "Idea" },
  { id: "draft", title: "Draft" },
  { id: "review", title: "Review" },
  { id: "approved", title: "Approved" },
  { id: "posted", title: "Posted" }
];

const platformVariant: Record<ContentPlatform, "info" | "warning" | "default"> = {
  X: "info",
  Reddit: "warning",
  Blog: "default"
};

type ContentResponse = ContentPayload & { error?: string };

export const ContentPipeline = () => {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newPlatform, setNewPlatform] = useState<ContentPlatform>("X");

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

  return (
    <div className="space-y-5">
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
                <CardTitle>{column.title}</CardTitle>
                <Badge>{column.items.length}</Badge>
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
                    "rounded-xl border border-border/70 bg-background/70 p-3 transition-all duration-300",
                    "hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-[0_14px_34px_-20px_rgba(91,126,255,0.8)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-tight">{item.title}</p>
                    <Badge variant={platformVariant[item.platform]}>{item.platform}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">{item.body}</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Updated {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
