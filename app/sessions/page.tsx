"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import {
  Activity,
  Clock,
  Cpu,
  RefreshCw,
  Zap,
  Radio,
  Timer,
  Hash
} from "lucide-react";

interface Session {
  key: string;
  kind: string;
  label?: string;
  displayName: string;
  model: string;
  totalTokens: number;
  contextTokens?: number;
  updatedAt: number;
  channel?: string;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch {
      // API might not exist yet — show empty state
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const totalTokens = sessions.reduce((sum, s) => sum + (s.totalTokens || 0), 0);
  const activeSessions = sessions.filter((s) => {
    const age = Date.now() - s.updatedAt;
    return age < 3600000; // active in last hour
  });

  const formatTokens = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return String(n);
  };

  const formatAge = (ts: number) => {
    const mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const getModelColor = (model: string) => {
    if (model.includes("opus")) return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
    if (model.includes("glm-5")) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (model.includes("glm-4")) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    if (model.includes("codex")) return "text-pink-400 bg-pink-500/10 border-pink-500/20";
    return "text-slate-400 bg-slate-500/10 border-slate-500/20";
  };

  const getSessionType = (s: Session) => {
    if (s.key.includes("cron")) return { label: "Cron", color: "bg-purple-500/20 text-purple-400" };
    if (s.key.includes("subagent")) return { label: "Sub-Agent", color: "bg-blue-500/20 text-blue-400" };
    if (s.key.includes("main:main")) return { label: "Heartbeat", color: "bg-emerald-500/20 text-emerald-400" };
    if (s.key.includes("discord")) return { label: "Discord", color: "bg-indigo-500/20 text-indigo-400" };
    return { label: "Session", color: "bg-slate-500/20 text-slate-400" };
  };

  return (
    <div className="page-transition space-y-8 pb-8 lg:space-y-10">
      {/* Header */}
      <AnimatedSection delay={0.02}>
        <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70 shadow-[0_28px_90px_-48px_rgba(72,140,255,0.45)]">
          <CardHeader className="p-6 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="info" className="gap-1 px-3 py-1 text-[11px] uppercase tracking-[0.08em]">
                <Radio className="h-3 w-3" />
                Sessions
              </Badge>
              <Badge className="border-white/15 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-foreground/90">
                {activeSessions.length} Active
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Session Monitor</h2>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                  Real-time view of all OpenClaw sessions — cron jobs, sub-agents, Discord, and heartbeats.
                </p>
              </div>
              <button
                onClick={fetchSessions}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-white/10"
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </button>
            </div>
          </CardHeader>
        </Card>
      </AnimatedSection>

      {/* Stats */}
      <AnimatedSection className="grid gap-4 grid-cols-2 md:grid-cols-4" delay={0.04}>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Sessions</p>
            <p className="text-2xl font-semibold">{sessions.length}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Active (1h)</p>
            <p className="text-2xl font-semibold text-emerald-400">{activeSessions.length}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Tokens</p>
            <p className="text-2xl font-semibold text-indigo-400">{formatTokens(totalTokens)}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Last Refresh</p>
            <p className="text-lg font-semibold">{lastRefresh.toLocaleTimeString()}</p>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Session List */}
      <AnimatedSection delay={0.06}>
        <div className="space-y-3">
          {loading ? (
            <Card className="border-white/15">
              <CardContent className="p-8 text-center animate-pulse text-muted-foreground">
                Loading sessions...
              </CardContent>
            </Card>
          ) : sessions.length === 0 ? (
            <Card className="border-white/15">
              <CardContent className="p-8 text-center">
                <Radio className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-3 text-sm text-muted-foreground">No sessions found</p>
                <p className="text-xs text-muted-foreground/70">Sessions will appear when the API is connected</p>
              </CardContent>
            </Card>
          ) : (
            sessions
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .map((session) => {
                const type = getSessionType(session);
                const modelColor = getModelColor(session.model || "");
                const isRecent = Date.now() - session.updatedAt < 300000; // 5 min
                
                return (
                  <Card
                    key={session.key}
                    className={`border-white/15 transition-all ${isRecent ? "border-emerald-500/30 shadow-[0_0_20px_-8px_rgba(16,185,129,0.3)]" : ""}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${type.color}`}>
                            {session.key.includes("cron") ? <Timer className="h-4 w-4" /> :
                             session.key.includes("subagent") ? <Zap className="h-4 w-4" /> :
                             session.key.includes("discord") ? <Hash className="h-4 w-4" /> :
                             <Activity className="h-4 w-4" />}
                          </div>
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-medium">
                                {session.label || session.displayName || session.key.split(":").pop()}
                              </p>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${type.color}`}>
                                {type.label}
                              </span>
                              {isRecent && (
                                <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  Live
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatAge(session.updatedAt)}
                              </span>
                              <span className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${modelColor}`}>
                                <Cpu className="h-2.5 w-2.5" />
                                {session.model || "unknown"}
                              </span>
                              {session.totalTokens > 0 && (
                                <span className="flex items-center gap-1">
                                  <Zap className="h-3 w-3" />
                                  {formatTokens(session.totalTokens)} tokens
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
          )}
        </div>
      </AnimatedSection>

      {/* Model Usage Breakdown */}
      <AnimatedSection delay={0.08}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Cpu className="h-4 w-4" /> Token Usage by Model
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            {(() => {
              const byModel: Record<string, { tokens: number; count: number }> = {};
              sessions.forEach((s) => {
                const model = s.model || "unknown";
                if (!byModel[model]) byModel[model] = { tokens: 0, count: 0 };
                byModel[model].tokens += s.totalTokens || 0;
                byModel[model].count += 1;
              });
              return (
                <div className="grid gap-2 text-xs md:grid-cols-3">
                  {Object.entries(byModel)
                    .sort((a, b) => b[1].tokens - a[1].tokens)
                    .map(([model, data]) => (
                      <div
                        key={model}
                        className={`rounded-lg border p-3 ${getModelColor(model)}`}
                      >
                        <p className="font-medium">{model}</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatTokens(data.tokens)} tokens · {data.count} sessions
                        </p>
                      </div>
                    ))}
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
