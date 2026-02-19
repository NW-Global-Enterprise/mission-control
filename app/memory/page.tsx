import { MemoryView } from "@/app/memory/memory-view";

const MemoryPage = () => {
  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Memory</h2>
        <p className="text-sm text-muted-foreground">
          Search and read markdown memory files from the shared workspace.
        </p>
      </section>

      <MemoryView />
    </div>
  );
};

export default MemoryPage;
