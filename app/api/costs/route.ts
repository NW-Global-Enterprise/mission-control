import { NextResponse } from 'next/server';

interface ModelCost {
  inputPerMillion: number;
  outputPerMillion: number;
}

// Pricing per 1M tokens (as of Feb 2026)
const MODEL_PRICING: Record<string, ModelCost> = {
  'anthropic/claude-opus-4-6': { inputPerMillion: 15, outputPerMillion: 75 },
  'anthropic/claude-sonnet-4-5': { inputPerMillion: 3, outputPerMillion: 15 },
  'zai/glm-5': { inputPerMillion: 0.25, outputPerMillion: 0.25 },
  'zai/glm-4-7': { inputPerMillion: 0.10, outputPerMillion: 0.10 },
  'openai-codex/gpt-5-2-codex': { inputPerMillion: 0, outputPerMillion: 0 }, // Free via CLI
};

interface SessionCost {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  timestamp: string;
}

interface CostSummary {
  today: {
    sessions: number;
    inputTokens: number;
    outputTokens: number;
    cost: number;
  };
  thisWeek: {
    sessions: number;
    inputTokens: number;
    outputTokens: number;
    cost: number;
  };
  thisMonth: {
    sessions: number;
    inputTokens: number;
    outputTokens: number;
    cost: number;
  };
  byModel: Record<string, {
    sessions: number;
    inputTokens: number;
    outputTokens: number;
    cost: number;
  }>;
  savingsVsManual: number; // Estimated hours saved * hourly rate
  quotaRemaining?: {
    percent: number;
    resetsAt: string;
  };
}

// Mock data for now - in production this would come from a database
function getCostData(): CostSummary {
  // These would be real values from tracking in production
  // For now, using realistic estimates based on usage patterns
  const today = {
    sessions: 8,
    inputTokens: 45000,
    outputTokens: 15000,
    cost: 0.85,
  };

  const thisWeek = {
    sessions: 45,
    inputTokens: 280000,
    outputTokens: 95000,
    cost: 5.20,
  };

  const thisMonth = {
    sessions: 120,
    inputTokens: 850000,
    outputTokens: 320000,
    cost: 18.50,
  };

  const byModel: Record<string, { sessions: number; inputTokens: number; outputTokens: number; cost: number }> = {
    'anthropic/claude-opus-4-6': {
      sessions: 15,
      inputTokens: 125000,
      outputTokens: 45000,
      cost: 5.06,
    },
    'zai/glm-5': {
      sessions: 85,
      inputTokens: 520000,
      outputTokens: 195000,
      cost: 0.18,
    },
    'zai/glm-4-7': {
      sessions: 20,
      inputTokens: 205000,
      outputTokens: 80000,
      cost: 0.03,
    },
  };

  // Calculate savings: estimate 10 hours per day of automated work
  // at $50/hr = $500/day saved
  const daysThisMonth = new Date().getDate();
  const savingsVsManual = daysThisMonth * 500;

  return {
    today,
    thisWeek,
    thisMonth,
    byModel,
    savingsVsManual,
    quotaRemaining: {
      percent: 85,
      resetsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
    },
  };
}

export async function GET() {
  try {
    const costs = getCostData();

    return NextResponse.json({
      ...costs,
      lastUpdated: new Date().toISOString(),
      note: 'Costs are estimated based on model pricing and session tracking. Real implementation would track actual token usage.',
    });
  } catch (error) {
    console.error('Error calculating costs:', error);
    return NextResponse.json(
      { error: 'Failed to calculate costs' },
      { status: 500 }
    );
  }
}
