"use client";

import { Search } from "lucide-react";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { SearchResult } from "@/lib/types";
import { cn } from "@/lib/utils";

const COMMAND_EVENT = "mission-control:open-command";

export const openCommandPalette = (): void => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(COMMAND_EVENT));
  }
};

export const CommandPalette = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const onOpen = (): void => setOpen(true);

    const onKey = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener(COMMAND_EVENT, onOpen);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(COMMAND_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams();
        if (query.trim()) {
          params.set("q", query.trim());
        }

        const response = await fetch(`/api/search?${params.toString()}`, { signal: controller.signal });

        if (!response.ok) {
          setResults([]);
          return;
        }

        const payload = (await response.json()) as { results: SearchResult[] };
        setResults(payload.results);
        setSelectedIndex(0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [open, query, pathname]);

  const limitedResults = useMemo(() => results.slice(0, 12), [results]);

  const onSelect = (href: string): void => {
    setOpen(false);
    setQuery("");
    router.push(href as Route);
  };

  if (!open) {
    return <></>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-12 backdrop-blur-sm md:pt-20"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            className="border-none bg-transparent px-0 focus-visible:ring-0"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setSelectedIndex((current) => (limitedResults.length === 0 ? 0 : (current + 1) % limitedResults.length));
              }

              if (event.key === "ArrowUp") {
                event.preventDefault();
                setSelectedIndex((current) =>
                  limitedResults.length === 0 ? 0 : (current - 1 + limitedResults.length) % limitedResults.length
                );
              }

              if (event.key === "Enter") {
                event.preventDefault();
                const selected = limitedResults[selectedIndex];
                if (selected) {
                  onSelect(selected.href);
                }
              }

              if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
              }
            }}
            placeholder="Search tasks and docs..."
          />
          <kbd className="rounded border border-border px-2 py-1 text-[10px] text-muted-foreground">Esc</kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {loading ? <p className="p-3 text-sm text-muted-foreground">Searching…</p> : null}
          {!loading && limitedResults.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">No matches found in tasks or memory docs.</p>
          ) : null}

          <div className="space-y-1">
            {limitedResults.map((result, index) => (
              <button
                key={`${result.type}-${result.id}`}
                className={cn(
                  "flex w-full items-start justify-between rounded-lg px-3 py-2 text-left transition",
                  index === selectedIndex ? "bg-muted" : "hover:bg-muted"
                )}
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => onSelect(result.href)}
                type="button"
              >
                <div>
                  <p className="text-sm font-medium">{result.title}</p>
                  <p className="text-xs text-muted-foreground">{result.subtitle}</p>
                  {result.snippet ? <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{result.snippet}</p> : null}
                </div>
                <Badge variant={result.type === "task" ? "info" : "default"}>{result.type}</Badge>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
