"use client";

import { formatDistanceToNow } from "date-fns";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { MemoryFileEntry, MemoryPayload } from "@/lib/types";
import { cn } from "@/lib/utils";

type MemoryApiResponse = MemoryPayload & { error?: string };

export const MemoryView = () => {
  const [files, setFiles] = useState<MemoryFileEntry[]>([]);
  const [query, setQuery] = useState("");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadFiles = async (): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/memory", { signal: controller.signal });
        const payload = (await response.json()) as MemoryApiResponse;

        if (!response.ok) {
          throw new Error(payload.error ?? "Unable to load memory files.");
        }

        setFiles(payload.files);
        setSelectedFileId((current) => current ?? payload.files[0]?.id ?? null);
      } catch (loadError) {
        if (controller.signal.aborted) {
          return;
        }
        setError(loadError instanceof Error ? loadError.message : "Unable to load memory files.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadFiles();

    return () => controller.abort();
  }, []);

  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return files;
    }

    return files.filter((file) =>
      `${file.name} ${file.relativePath} ${file.content}`.toLowerCase().includes(normalizedQuery)
    );
  }, [files, query]);

  const selectedFile = filteredFiles.find((file) => file.id === selectedFileId) ?? filteredFiles[0] ?? null;

  useEffect(() => {
    if (!selectedFile) {
      setSelectedFileId(null);
      return;
    }

    setSelectedFileId(selectedFile.id);
  }, [selectedFile]);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="h-[calc(100vh-170px)] overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle>Memory Files</CardTitle>
          <CardDescription>Global search across all markdown notes.</CardDescription>
          <Input
            placeholder="Search filenames + content..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </CardHeader>
        <CardContent className="h-[calc(100%-138px)] overflow-y-auto pr-2">
          {loading ? <p className="text-sm text-muted-foreground">Loading memory files…</p> : null}
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          {!loading && !error && filteredFiles.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-5 text-sm text-muted-foreground">
              No markdown files matched your search.
            </p>
          ) : null}

          <div className="space-y-2">
            {filteredFiles.map((file) => {
              const isActive = file.id === selectedFile?.id;

              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-left transition",
                    isActive
                      ? "border-primary/50 bg-primary/10"
                      : "border-border/60 bg-muted/20 hover:border-primary/40 hover:bg-muted/40"
                  )}
                >
                  <p className="truncate text-sm font-medium">{file.name.replace(/\.md$/i, "")}</p>
                  <p className="truncate text-xs text-muted-foreground">{file.relativePath}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="h-[calc(100vh-170px)] overflow-hidden">
        <CardHeader>
          {selectedFile ? (
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>{selectedFile.name.replace(/\.md$/i, "")}</CardTitle>
                <CardDescription>{selectedFile.relativePath}</CardDescription>
              </div>
              <Badge variant="info">
                Updated {formatDistanceToNow(new Date(selectedFile.modifiedAt), { addSuffix: true })}
              </Badge>
            </div>
          ) : (
            <div>
              <CardTitle>No file selected</CardTitle>
              <CardDescription>Pick a markdown file to view its content.</CardDescription>
            </div>
          )}
        </CardHeader>
        <CardContent className="h-[calc(100%-88px)] overflow-y-auto">
          {selectedFile ? (
            <article className="brain-markdown max-w-none text-sm">
              {typeof ReactMarkdown === "function" ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {selectedFile.content}
                </ReactMarkdown>
              ) : (
                <pre className="whitespace-pre-wrap text-sm text-muted-foreground">{selectedFile.content}</pre>
              )}
            </article>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
              No matching files found.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
