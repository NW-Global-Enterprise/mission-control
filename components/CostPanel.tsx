'use client';

import { useState, useEffect } from 'react';

interface CostData {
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
  savingsVsManual: number;
  quotaRemaining?: {
    percent: number;
    resetsAt: string;
  };
  lastUpdated: string;
}

function formatTokens(tokens: number): string {
  if (tokens >= 1000000) {
    return `${(tokens / 1000000).toFixed(1)}M`;
  }
  if (tokens >= 1000) {
    return `${(tokens / 1000).toFixed(0)}K`;
  }
  return tokens.toString();
}

function getModelShortName(model: string): string {
  if (model.includes('opus')) return 'Opus 4.6';
  if (model.includes('sonnet')) return 'Sonnet 4.5';
  if (model.includes('glm-5')) return 'GLM-5';
  if (model.includes('glm-4')) return 'GLM-4.7';
  if (model.includes('codex')) return 'Codex';
  return model.split('/').pop() || model;
}

export default function CostPanel() {
  const [costs, setCosts] = useState<CostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCosts = async () => {
      try {
        const response = await fetch('/api/costs');
        if (!response.ok) {
          throw new Error('Failed to fetch costs');
        }
        const data = await response.json();
        setCosts(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchCosts();
    const interval = setInterval(fetchCosts, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          Token Economy
        </h3>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-zinc-800 rounded w-3/4" />
          <div className="h-4 bg-zinc-800 rounded w-1/2" />
          <div className="h-4 bg-zinc-800 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (error || !costs) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          Token Economy
        </h3>
        <p className="text-red-400 text-sm">{error || 'No data available'}</p>
      </div>
    );
  }

  const totalTokens = costs.thisMonth.inputTokens + costs.thisMonth.outputTokens;

  return (
    <div className="space-y-4">
      {/* Main Cost Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <p className="text-xs text-zinc-500">Today</p>
          <p className="text-lg font-semibold text-zinc-200">${costs.today.cost.toFixed(2)}</p>
          <p className="text-[10px] text-zinc-600">{costs.today.sessions} sessions</p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <p className="text-xs text-zinc-500">This Week</p>
          <p className="text-lg font-semibold text-zinc-200">${costs.thisWeek.cost.toFixed(2)}</p>
          <p className="text-[10px] text-zinc-600">{costs.thisWeek.sessions} sessions</p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <p className="text-xs text-zinc-500">This Month</p>
          <p className="text-lg font-semibold text-zinc-200">${costs.thisMonth.cost.toFixed(2)}</p>
          <p className="text-[10px] text-zinc-600">{costs.thisMonth.sessions} sessions</p>
        </div>
      </div>

      {/* Quota Status */}
      {costs.quotaRemaining && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-zinc-400">Quota Remaining</span>
            <span className="text-sm font-mono text-zinc-300">{costs.quotaRemaining.percent}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                costs.quotaRemaining.percent > 50 ? 'bg-green-500' :
                costs.quotaRemaining.percent > 25 ? 'bg-orange-500' : 'bg-red-500'
              }`}
              style={{ width: `${costs.quotaRemaining.percent}%` }}
            />
          </div>
          <p className="text-[10px] text-zinc-600 mt-1">
            Resets: {new Date(costs.quotaRemaining.resetsAt).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Cost by Model */}
      <div className="space-y-2">
        <p className="text-xs text-zinc-500 uppercase tracking-wider">Cost by Model</p>
        {Object.entries(costs.byModel)
          .sort((a, b) => b[1].cost - a[1].cost)
          .map(([model, data]) => (
            <div key={model} className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">{getModelShortName(model)}</span>
              <div className="text-right">
                <span className="text-zinc-200 font-mono">${data.cost.toFixed(2)}</span>
                <span className="text-zinc-600 text-xs ml-2">({data.sessions} sessions)</span>
              </div>
            </div>
          ))}
      </div>

      {/* Savings */}
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs text-zinc-400">Estimated Savings</p>
            <p className="text-lg font-semibold text-emerald-400">${costs.savingsVsManual.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-500">vs. Manual Work</p>
            <p className="text-xs text-zinc-500">@ $50/hr</p>
          </div>
        </div>
      </div>

      {/* Total Tokens */}
      <div className="text-xs text-zinc-600 text-center">
        Total tokens this month: {formatTokens(totalTokens)}
      </div>
    </div>
  );
}
