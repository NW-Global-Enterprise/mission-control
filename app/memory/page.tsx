"use client";

import { useState, useEffect, useCallback } from "react";

interface MemoryFile {
  name: string;
  size: number;
  modified: string;
  type: string;
}

interface SearchResult {
  file: string;
  line: number;
  snippet: string;
}

export default function MemoryPage() {
  const [files, setFiles] = useState<MemoryFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [content, setContent] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch("/api/memory");
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error("Failed to fetch memory files:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const openFile = async (fileName: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/memory?file=${encodeURIComponent(fileName)}`);
      const data = await res.json();
      setSelectedFile(fileName);
      setContent(data.content || "");
      setSearchResults([]);
    } catch (err) {
      console.error("Failed to open file:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.length < 2) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/memory?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.searchResults || []);
      setSelectedFile(null);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Memory</h2>
        <p className="text-sm text-muted-foreground">All memory files — searchable and browsable.</p>
      </section>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search memory files... (min 2 chars)"
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors"
        >
          Search
        </button>
      </form>

      {loading ? (
        <div className="animate-pulse text-muted-foreground py-10 text-center">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* File List */}
          <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800 rounded-xl p-4 max-h-[600px] overflow-y-auto">
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              {files.length} files
            </h3>
            <div className="space-y-1">
              {files.map((file) => (
                <button
                  key={file.name}
                  onClick={() => openFile(file.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedFile === file.name
                      ? "bg-emerald-600/20 text-emerald-400 border border-emerald-600/30"
                      : "hover:bg-slate-800 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate font-mono">{file.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {formatSize(file.size)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(file.modified)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Content Viewer */}
          <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-4">
            {searchResults.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  {searchResults.length} results for &quot;{searchQuery}&quot;
                </h3>
                {searchResults.map((result, idx) => (
                  <button
                    key={idx}
                    onClick={() => openFile(result.file)}
                    className="w-full text-left p-3 bg-slate-800/50 hover:bg-slate-800 rounded-lg text-sm transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-emerald-400">{result.file}</span>
                      <span className="text-xs text-muted-foreground">line {result.line}</span>
                    </div>
                    <div className="text-slate-300 truncate">{result.snippet}</div>
                  </button>
                ))}
              </div>
            ) : selectedFile ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-emerald-400">{selectedFile}</h3>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="text-xs text-muted-foreground hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <pre className="bg-slate-950 rounded-lg p-4 overflow-auto max-h-[500px] text-sm text-slate-300 whitespace-pre-wrap font-mono">
                  {content}
                </pre>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-20">
                Select a file to view its contents, or search across all files.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
