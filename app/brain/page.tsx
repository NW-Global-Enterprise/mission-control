import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui/badge";
import { BrainSidebar } from "@/components/brain/brain-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BrainNode } from "@/lib/types";
import { readBrainDocument, readBrainTree } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

const getFirstMarkdownPath = (nodes: BrainNode[]): string | null => {
  for (const node of nodes) {
    if (node.type === "file" && node.name.toLowerCase().endsWith(".md")) {
      return node.relativePath;
    }

    if (node.type === "directory" && node.children) {
      const child = getFirstMarkdownPath(node.children);
      if (child) {
        return child;
      }
    }
  }

  return null;
};

type BrainPageProps = {
  searchParams?: Promise<{ doc?: string | string[] }>;
};

const BrainPage = async ({ searchParams }: BrainPageProps) => {
  const tree = await readBrainTree();
  const params = searchParams ? await searchParams : undefined;
  const rawDoc = params?.doc;
  const unsafeDoc = Array.isArray(rawDoc) ? rawDoc[0] : rawDoc;
  const decodedDoc = unsafeDoc ? decodeURIComponent(unsafeDoc) : null;
  const selectedDoc = decodedDoc && !decodedDoc.includes("..") ? decodedDoc : getFirstMarkdownPath(tree);
  const document = selectedDoc ? await readBrainDocument(selectedDoc) : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <Card className="h-[calc(100vh-170px)] overflow-hidden transition-all duration-200 hover:border-primary/40">
        <CardHeader className="pb-3">
          <CardTitle>Second Brain</CardTitle>
          <CardDescription>Browse notes from ../memory/</CardDescription>
        </CardHeader>
        <CardContent className="h-[calc(100%-74px)] overflow-y-auto pr-2">
          <BrainSidebar tree={tree} activeDoc={document?.relativePath ?? null} />
        </CardContent>
      </Card>

      <Card className="h-[calc(100vh-170px)] overflow-hidden transition-all duration-200 hover:border-primary/40">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>{document ? document.name.replace(/\.md$/i, "") : "No document selected"}</CardTitle>
              <CardDescription>
                {document ? document.relativePath : "Pick a markdown file from the tree or use Cmd+K to search."}
              </CardDescription>
            </div>
            {document ? <Badge variant="info">Markdown</Badge> : null}
          </div>
        </CardHeader>
        <CardContent className="h-[calc(100%-88px)] space-y-3 overflow-y-auto">
          {document ? (
            <>
              <p className="text-xs text-muted-foreground">Updated {formatDateTime(document.modifiedAt)}</p>
              <article className="brain-markdown max-w-none text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                  {document.content}
                </ReactMarkdown>
              </article>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
              No markdown file found in ../memory/. Add one and refresh.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BrainPage;
