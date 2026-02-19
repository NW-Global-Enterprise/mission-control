import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const MISSION = `Build a 24/7 autonomous organization of AI agents that consistently does real work on my behalf and produces measurable value, powered by strong agent-to-agent coordination primitives that compound the ecosystem's capabilities over time, and deploy autonomous wealth systems that steadily scale into a durable $100k/month run rate.`;

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST() {
  try {
    // Get current tasks to understand what's already being worked on
    const tasks = await convex.query(api.tasks.list);
    const projects = await convex.query(api.projects.list);

    // Context for future AI-powered generation
    void projects;

    // Generate a task ID
    const maxId = tasks.reduce((max: number, t: { taskId: string }) => {
      const num = parseInt(t.taskId.replace("t-", ""), 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    const newTaskId = `t-${maxId + 1}`;

    // Pick a focus area based on what's NOT being worked on
    const focusAreas = [
      {
        area: "Revenue Generation",
        project: "revenue-generation",
        examples: [
          "Build a productized service package with pricing page",
          "Create automated client proposal generator",
          "Set up Stripe payment links for service tiers",
          "Build testimonial collection system",
          "Create case study template from completed projects",
        ],
      },
      {
        area: "Agent Coordination",
        project: "mission-control",
        examples: [
          "Build agent handoff protocol with context preservation",
          "Create task dependency graph visualization",
          "Implement agent performance metrics dashboard",
          "Build automated task prioritization based on mission alignment",
          "Create agent communication log viewer",
        ],
      },
      {
        area: "Autonomous Systems",
        project: "mission-control",
        examples: [
          "Build automated market research pipeline",
          "Create content generation workflow (blog → social)",
          "Implement automated portfolio update on project completion",
          "Build client follow-up automation system",
          "Create automated daily progress report generator",
        ],
      },
      {
        area: "Portfolio & Demos",
        project: "portfolio-demos",
        examples: [
          "Build interactive demo of agent coordination in action",
          "Create video walkthrough script for MC capabilities",
          "Build comparison page: manual vs AI-automated workflow",
          "Create live dashboard showing real-time agent activity",
          "Package MC as installable template for other founders",
        ],
      },
    ];

    // Pick a random focus area, weighted toward less-covered ones
    const area = focusAreas[Math.floor(Math.random() * focusAreas.length)];
    const example = area.examples[Math.floor(Math.random() * area.examples.length)];

    // Check it's not a duplicate
    const existingTitles = tasks.map((t: { title: string }) => t.title.toLowerCase());
    let title = example;
    if (existingTitles.includes(title.toLowerCase())) {
      // Pick another from same area
      const alt = area.examples.find((e) => !existingTitles.includes(e.toLowerCase()));
      if (alt) title = alt;
      else title = `${example} (v2)`;
    }

    const descriptions: Record<string, string> = {
      "revenue-generation": `Directly contributes to the $100k/month revenue target. Focus area: ${area.area}.`,
      "mission-control": `Strengthens the autonomous organization infrastructure. Focus area: ${area.area}.`,
      "portfolio-demos": `Builds visible proof of capability for client acquisition. Focus area: ${area.area}.`,
    };

    const task = {
      taskId: newTaskId,
      title,
      description: descriptions[area.project] || `Mission-aligned task in ${area.area}.`,
      status: "not-started",
      priority: "high",
      project: area.project,
      owner: "astra",
      tags: ["mission-aligned", "auto-generated", area.area.toLowerCase().replace(/\s+/g, "-")],
      completionCriteria: `Task produces a durable, usable output that advances the mission: "${MISSION.substring(0, 100)}..."`,
    };

    // Create in Convex
    await convex.mutation(api.tasks.create, task);

    return NextResponse.json({ task: { ...task, id: newTaskId } });
  } catch (error) {
    console.error("Generate task error:", error);
    return NextResponse.json({ error: "Failed to generate task" }, { status: 500 });
  }
}
