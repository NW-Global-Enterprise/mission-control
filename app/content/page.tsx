import { ContentPipeline } from "@/app/content/content-pipeline";

const ContentPage = () => {
  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Content Pipeline</h2>
        <p className="text-sm text-muted-foreground">
          Manage draft flow from idea through posting across X, Reddit, and Blog.
        </p>
      </section>

      <ContentPipeline />
    </div>
  );
};

export default ContentPage;
