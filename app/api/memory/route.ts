import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import type { MemoryFileEntry } from "@/lib/types";

const MEMORY_DIR = "/Users/tylernw/.openclaw/workspace/memory";
const ROOT_MEMORY_FILE = "/Users/tylernw/.openclaw/workspace/MEMORY.md";

const readMarkdownFiles = async (baseDir: string, nestedPath = ""): Promise<MemoryFileEntry[]> => {
  const target = path.join(baseDir, nestedPath);
  const entries = await fs.readdir(target, { withFileTypes: true });
  const files: MemoryFileEntry[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) {
      continue;
    }

    const nextRelative = path.join(nestedPath, entry.name);
    const absolutePath = path.join(baseDir, nextRelative);

    if (entry.isDirectory()) {
      const nestedFiles = await readMarkdownFiles(baseDir, nextRelative);
      files.push(...nestedFiles);
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
      continue;
    }

    const [content, stats] = await Promise.all([fs.readFile(absolutePath, "utf-8"), fs.stat(absolutePath)]);
    files.push({
      id: absolutePath,
      name: entry.name,
      relativePath: nextRelative,
      absolutePath,
      content,
      modifiedAt: stats.mtime.toISOString()
    });
  }

  return files;
};

const readRootMemoryFile = async (): Promise<MemoryFileEntry | null> => {
  try {
    const [content, stats] = await Promise.all([fs.readFile(ROOT_MEMORY_FILE, "utf-8"), fs.stat(ROOT_MEMORY_FILE)]);
    return {
      id: ROOT_MEMORY_FILE,
      name: path.basename(ROOT_MEMORY_FILE),
      relativePath: "MEMORY.md",
      absolutePath: ROOT_MEMORY_FILE,
      content,
      modifiedAt: stats.mtime.toISOString()
    };
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  try {
    const [directoryFiles, rootFile] = await Promise.all([readMarkdownFiles(MEMORY_DIR), readRootMemoryFile()]);
    const allFiles = rootFile ? [rootFile, ...directoryFiles] : directoryFiles;
    const deduped = Array.from(new Map(allFiles.map((file) => [file.id, file])).values()).sort((a, b) =>
      a.relativePath.localeCompare(b.relativePath)
    );

    return NextResponse.json({ files: deduped });
  } catch (error) {
    return NextResponse.json(
      {
        files: [],
        error: error instanceof Error ? error.message : "Unable to read memory files."
      },
      { status: 500 }
    );
  }
};
