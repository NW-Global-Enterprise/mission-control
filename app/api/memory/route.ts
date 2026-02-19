import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { isDemoModeServer, sanitizeMemoryContent } from "@/lib/privacy";

const MEMORY_DIR = path.join(process.cwd(), "..", "memory");

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const file = searchParams.get("file");
    const query = searchParams.get("q")?.toLowerCase();
    const demoMode = isDemoModeServer(request);

    // If requesting a specific file
    if (file) {
      const filePath = path.join(MEMORY_DIR, file);
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
      }
      let content = fs.readFileSync(filePath, "utf-8");
      if (demoMode) {
        content = sanitizeMemoryContent(content);
      }
      return NextResponse.json({ file, content });
    }

    // List all files
    if (!fs.existsSync(MEMORY_DIR)) {
      return NextResponse.json({ files: [] });
    }

    const files = fs.readdirSync(MEMORY_DIR)
      .filter(f => f.endsWith(".md") || f.endsWith(".json"))
      .map(f => {
        const filePath = path.join(MEMORY_DIR, f);
        const stats = fs.statSync(filePath);
        return {
          name: f,
          size: stats.size,
          modified: stats.mtime,
          type: f.endsWith(".md") ? "markdown" : "json"
        };
      })
      .sort((a, b) => b.modified.getTime() - a.modified.getTime());

    // If search query provided
    if (query && query.length >= 2) {
      const results: Array<{ file: string; line: number; snippet: string }> = [];
      for (const f of files.filter(f => f.type === "markdown")) {
        const filePath = path.join(MEMORY_DIR, f.name);
        const content = fs.readFileSync(filePath, "utf-8");
        const lines = content.split("\n");
        lines.forEach((line, idx) => {
          if (line.toLowerCase().includes(query)) {
            results.push({
              file: f.name,
              line: idx + 1,
              snippet: line.trim().substring(0, 150)
            });
          }
        });
      }
      return NextResponse.json({ files, searchResults: results.slice(0, 50) });
    }

    return NextResponse.json({ files });
  } catch (err) {
    console.error("Memory API error:", err);
    return NextResponse.json({ error: "Failed to read memory" }, { status: 500 });
  }
}
