import { LiveClock } from "@/components/layout/live-clock";
import { NavLink } from "@/components/layout/nav-link";
import { PrivacyToggle } from "@/components/privacy-toggle";

export const TopNav = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-background/70 backdrop-blur">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-3 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-lg font-semibold tracking-tight text-foreground">NW Mission Control</h1>
            <p className="text-xs text-muted-foreground">AI operations dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <PrivacyToggle />
            <LiveClock />
          </div>
        </div>

        <nav className="mt-3 flex gap-1 overflow-x-auto pb-1">
          <NavLink href="/" label="Dashboard" />
          <NavLink href="/kanban" label="Kanban" />
          <NavLink href="/team" label="Team" />
          <NavLink href="/crm" label="CRM" />
          <NavLink href="/inquiries" label="Inquiries" />
          <NavLink href="/projects" label="Projects" />
          <NavLink href="/calendar" label="Calendar" />
          <NavLink href="/content" label="Content" />
          <NavLink href="/sessions" label="Sessions" />
          <NavLink href="/revenue" label="Revenue" />
          <NavLink href="/knowledge" label="Knowledge" />
          <NavLink href="/activity" label="Activity" />
        </nav>
      </div>
    </header>
  );
};
