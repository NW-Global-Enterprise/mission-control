"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import { 
  Bot, 
  Brain, 
  Cpu, 
  Crown, 
  Sparkles, 
  Terminal, 
  Zap,
  MessageSquare,
  Calendar,
  Search,
  PenTool,
  Image as ImageIcon
} from "lucide-react";

interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  description: string;
  capabilities: string[];
  type: "brain" | "muscle" | "specialized";
  status: "active" | "standby";
  icon: React.ReactNode;
}

const agents: Agent[] = [
  {
    id: "astra",
    name: "Astra",
    role: "Chief of Staff",
    model: "Claude Opus 4.6",
    description: "The brain. Handles all direct communication with Tyler, complex strategy, difficult problems, and orchestrates the entire operation. Has full context of NW Global Enterprise history and goals.",
    capabilities: [
      "Strategy & Planning",
      "Direct Communication",
      "Task Orchestration",
      "Complex Problem Solving",
      "Mission Control Management",
      "Revenue Strategy"
    ],
    type: "brain",
    status: "active",
    icon: <Crown className="h-6 w-6" />
  },
  {
    id: "codex",
    name: "Codex",
    role: "Code Architect",
    model: "GPT-5.2 Codex",
    description: "ALL coding tasks go through Codex. Building, refactoring, debugging, and shipping code. Works autonomously on codebase changes with PR-based workflow.",
    capabilities: [
      "Full-Stack Development",
      "Code Review",
      "Bug Fixes",
      "Feature Implementation",
      "Refactoring",
      "Testing"
    ],
    type: "specialized",
    status: "active",
    icon: <Terminal className="h-6 w-6" />
  },
  {
    id: "glm5",
    name: "GLM-5",
    role: "Research & Operations",
    model: "GLM-5",
    description: "The mid-tier muscle. Handles cron jobs, sub-agent tasks, research, heartbeats, and routine operations. Very capable, saves Opus for what matters.",
    capabilities: [
      "Web Research",
      "Content Analysis",
      "Cron Jobs",
      "Heartbeat Checks",
      "Data Processing",
      "Summarization"
    ],
    type: "muscle",
    status: "active",
    icon: <Search className="h-6 w-6" />
  },
  {
    id: "glm47",
    name: "GLM-4.7",
    role: "Light Automation",
    model: "GLM-4.7",
    description: "The lightweight muscle. Simple automated tasks like QMD index refresh, basic checks, and trivial operations. Maximum efficiency.",
    capabilities: [
      "Index Updates",
      "Basic Checks",
      "Simple Automation",
      "Status Polling"
    ],
    type: "muscle",
    status: "standby",
    icon: <Zap className="h-6 w-6" />
  }
];

const typeColors = {
  brain: "from-indigo-500/20 to-indigo-600/10 border-indigo-500/30",
  muscle: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30",
  specialized: "from-amber-500/20 to-amber-600/10 border-amber-500/30"
};

const typeBadges = {
  brain: { variant: "info" as const, label: "Brain" },
  muscle: { variant: "success" as const, label: "Muscle" },
  specialized: { variant: "warning" as const, label: "Specialized" }
};

export default function TeamPage() {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  return (
    <div className="page-transition space-y-8 pb-8 lg:space-y-10">
      {/* Header */}
      <AnimatedSection delay={0.02}>
        <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70 shadow-[0_28px_90px_-48px_rgba(72,140,255,0.45)]">
          <CardHeader className="p-6 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="info" className="gap-1 px-3 py-1 text-[11px] uppercase tracking-[0.08em]">
                <Bot className="h-3 w-3" />
                Agent Architecture
              </Badge>
              <Badge className="border-white/15 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-foreground/90">
                4 Agents Active
              </Badge>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Meet the Team</h2>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                Our agent hierarchy — Brain for strategy, Muscle for execution, Specialized for domains. 
                One person, multiple agents, infinite leverage.
              </p>
            </div>
          </CardHeader>
        </Card>
      </AnimatedSection>

      {/* Architecture Diagram */}
      <AnimatedSection delay={0.04}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Brain className="h-4 w-4" /> Architecture Philosophy
            </CardTitle>
            <CardDescription>
              Skills beat agents. One main brain with skills for repeating tasks. Sub-agents only for heavy background work.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid gap-3 text-xs md:grid-cols-3">
              <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3">
                <p className="font-medium text-indigo-400">Brain (Opus 4.6)</p>
                <p className="mt-1 text-muted-foreground">Tyler conversations, strategy, hard problems</p>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="font-medium text-emerald-400">Muscle (GLM-5/4.7)</p>
                <p className="mt-1 text-muted-foreground">Crons, research, heartbeats, automation</p>
              </div>
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="font-medium text-amber-400">Specialized (Codex)</p>
                <p className="mt-1 text-muted-foreground">All coding tasks, PR-based workflow</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Agent Cards */}
      <AnimatedSection className="grid gap-4 md:grid-cols-2" delay={0.06}>
        {agents.map((agent) => (
          <Card
            key={agent.id}
            className={`cursor-pointer transition-all duration-300 hover:scale-[1.01] border bg-gradient-to-br ${typeColors[agent.type]}`}
            onClick={() => setSelectedAgent(selectedAgent?.id === agent.id ? null : agent)}
          >
            <CardHeader className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`rounded-xl p-2.5 ${
                    agent.type === "brain" ? "bg-indigo-500/20 text-indigo-400" :
                    agent.type === "muscle" ? "bg-emerald-500/20 text-emerald-400" :
                    "bg-amber-500/20 text-amber-400"
                  }`}>
                    {agent.icon}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{agent.name}</CardTitle>
                    <CardDescription>{agent.role}</CardDescription>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={typeBadges[agent.type].variant}>
                    {typeBadges[agent.type].label}
                  </Badge>
                  <Badge variant={agent.status === "active" ? "success" : "secondary"} className="text-[10px]">
                    {agent.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <p className="text-sm text-muted-foreground mb-3">{agent.description}</p>
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{agent.model}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {agent.capabilities.slice(0, 4).map((cap) => (
                  <Badge key={cap} variant="outline" className="text-[10px]">
                    {cap}
                  </Badge>
                ))}
                {agent.capabilities.length > 4 && (
                  <Badge variant="outline" className="text-[10px]">
                    +{agent.capabilities.length - 4} more
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </AnimatedSection>

      {/* Skills Section */}
      <AnimatedSection delay={0.08}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4" /> Skills Library
            </CardTitle>
            <CardDescription>
              Single agent + skills beats multi-agent complexity. Skills are markdown files that give Astra new capabilities.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid gap-2 text-xs md:grid-cols-4">
              <div className="rounded-lg border border-white/10 bg-muted/15 p-3">
                <MessageSquare className="h-4 w-4 text-indigo-400 mb-1" />
                <p className="font-medium">x-automation</p>
                <p className="text-muted-foreground">X/Twitter posting</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 p-3">
                <Calendar className="h-4 w-4 text-emerald-400 mb-1" />
                <p className="font-medium">morning-brief</p>
                <p className="text-muted-foreground">Daily briefing</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 p-3">
                <Search className="h-4 w-4 text-amber-400 mb-1" />
                <p className="font-medium">revenue-research</p>
                <p className="text-muted-foreground">Market analysis</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 p-3">
                <PenTool className="h-4 w-4 text-pink-400 mb-1" />
                <p className="font-medium">copywriting</p>
                <p className="text-muted-foreground">Content creation</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Model Routing */}
      <AnimatedSection delay={0.1}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">Model Routing</CardTitle>
            <CardDescription>
              Intelligent model selection — use the cheapest model that can do the job.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 text-xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-2">
                <span className="font-medium text-indigo-400">Opus 4.6</span>
                <span className="text-muted-foreground">Tyler conversations + hard problems</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2">
                <span className="font-medium text-emerald-400">GLM-5</span>
                <span className="text-muted-foreground">Crons, sub-agents, research, heartbeats</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-amber-500/20 bg-amber-500/5 p-2">
                <span className="font-medium text-amber-400">GLM-4.7</span>
                <span className="text-muted-foreground">Simple automation (QMD refresh, basic checks)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-pink-500/20 bg-pink-500/5 p-2">
                <span className="font-medium text-pink-400">Codex</span>
                <span className="text-muted-foreground">ALL coding tasks</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
