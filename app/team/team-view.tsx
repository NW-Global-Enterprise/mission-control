"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type TeamMemberWithTasks = {
  id: string;
  name: string;
  role: string;
  emoji: string;
  status: "online" | "idle" | "offline";
  model?: string;
  capabilities: string[];
  currentTasks: { id: string; title: string }[];
};

const STATUS_STYLES: Record<string, { dot: string; label: string }> = {
  online: { dot: "bg-emerald-400", label: "Online" },
  idle: { dot: "bg-amber-400", label: "Idle" },
  offline: { dot: "bg-zinc-500", label: "Offline" }
};

export const TeamView = () => {
  const [members, setMembers] = useState<TeamMemberWithTasks[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((data) => setMembers(data.members ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-muted-foreground animate-pulse">Loading team…</div>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((member) => {
        const style = STATUS_STYLES[member.status] ?? STATUS_STYLES.offline;
        return (
          <Card key={member.id} className="relative overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-2xl">
                  {member.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold">{member.name}</h3>
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <span className={cn("inline-block h-2 w-2 rounded-full", style.dot)} />
                      {style.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                  {member.model && (
                    <p className="mt-0.5 text-[10px] text-muted-foreground/60">{member.model}</p>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {member.currentTasks.length > 0 && (
                <div>
                  <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Working on
                  </p>
                  {member.currentTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-md border border-white/5 bg-muted/40 px-2.5 py-1.5 text-xs"
                    >
                      <span className="text-muted-foreground">{task.id}</span>{" "}
                      <span className="text-foreground">{task.title}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {member.capabilities.map((cap) => (
                  <Badge key={cap} variant="default" className="text-[10px]">
                    {cap}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
