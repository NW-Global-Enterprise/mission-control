import { LiveClock } from "@/components/layout/live-clock";
import { NavLink } from "@/components/layout/nav-link";

export const TopNav = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-3 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">NW Mission Control</h1>
            <p className="text-xs text-muted-foreground">AI operations dashboard</p>
          </div>
          <LiveClock />
        </div>

        <nav className="mt-3 flex gap-1 overflow-x-auto pb-1">
          <NavLink href="/" label="Dashboard" />
          <NavLink href="/kanban" label="Kanban" />
          <NavLink href="/brain" label="Second Brain" />
          <NavLink href="/approvals" label="Approvals" />
          <NavLink href="/calendar" label="Calendar" />
          <NavLink href="/settings" label="Settings" />
        </nav>
      </div>
    </header>
  );
};
