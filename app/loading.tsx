const Loading = () => {
  return (
    <div className="space-y-4 page-transition" aria-live="polite" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-xl border border-border bg-card/60" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-border bg-card/60" />
    </div>
  );
};

export default Loading;
