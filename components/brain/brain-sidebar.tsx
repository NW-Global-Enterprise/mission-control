"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight, FileText, Folder } from "lucide-react";
import { useMemo, useState } from "react";
import type { BrainNode } from "@/lib/types";
import { cn } from "@/lib/utils";

const collectDirectories = (nodes: BrainNode[]): string[] =>
  nodes.flatMap((node) => {
    if (node.type !== "directory") {
      return [];
    }

    return [node.relativePath, ...collectDirectories(node.children ?? [])];
  });

const isMarkdownFile = (name: string): boolean => name.toLowerCase().endsWith(".md");

const FolderNode = ({
  node,
  activeDoc,
  depth,
  expanded,
  onToggle
}: {
  node: BrainNode;
  activeDoc: string | null;
  depth: number;
  expanded: Set<string>;
  onToggle: (path: string) => void;
}) => {
  if (node.type === "file") {
    if (!isMarkdownFile(node.name)) {
      return <></>;
    }

    const isActive = node.relativePath === activeDoc;
    return (
      <li>
        <Link
          href={`/brain?doc=${encodeURIComponent(node.relativePath)}`}
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition",
            isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
        >
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{node.name.replace(/\.md$/i, "")}</span>
        </Link>
      </li>
    );
  }

  const isOpen = expanded.has(node.relativePath);
  const hasChildren = (node.children ?? []).some((child) => child.type === "directory" || isMarkdownFile(child.name));

  return (
    <li>
      <button
        type="button"
        onClick={() => onToggle(node.relativePath)}
        className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-xs uppercase tracking-wide text-muted-foreground transition hover:bg-muted/40"
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        <Folder className="h-3.5 w-3.5" />
        <span className="truncate">{node.name}</span>
      </button>
      {isOpen ? (
        hasChildren ? (
          <ul className="space-y-1">
            {node.children?.map((child) => (
              <FolderNode
                key={child.relativePath}
                node={child}
                activeDoc={activeDoc}
                depth={depth + 1}
                expanded={expanded}
                onToggle={onToggle}
              />
            ))}
          </ul>
        ) : (
          <p className="px-2 pb-1 text-xs text-muted-foreground" style={{ paddingLeft: `${depth * 14 + 22}px` }}>
            No files yet
          </p>
        )
      ) : null}
    </li>
  );
};

export const BrainSidebar = ({ tree, activeDoc }: { tree: BrainNode[]; activeDoc: string | null }) => {
  const initialExpanded = useMemo(() => new Set<string>(collectDirectories(tree)), [tree]);
  const [expanded, setExpanded] = useState<Set<string>>(initialExpanded);

  const onToggle = (path: string): void => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  if (tree.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
        No folders found in ../memory/. Create markdown files to begin.
      </p>
    );
  }

  return (
    <ul className="space-y-1">
      {tree.map((node) => (
        <FolderNode
          key={node.relativePath}
          node={node}
          activeDoc={activeDoc}
          depth={0}
          expanded={expanded}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
};
