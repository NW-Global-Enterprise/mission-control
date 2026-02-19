import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Revenue Dashboard | Mission Control',
  description: 'Track revenue progress toward $40K goal',
};

interface RevenueData {
  goal: number;
  current: number;
  currency: string;
  sources: RevenueSource[];
  milestones: Milestone[];
  lastUpdated: string;
}

interface RevenueSource {
  id: string;
  type: 'landing-page' | 'discord-bot' | 'consulting' | 'other';
  client: string;
  amount: number;
  status: 'completed' | 'in-progress' | 'pending';
  date: string;
}

interface Milestone {
  amount: number;
  label: string;
  achieved: boolean;
  date: string | null;
}

interface PipelineItem {
  id: string;
  client: string;
  service: string;
  value: number;
  status: 'lead' | 'proposal' | 'negotiation' | 'won' | 'lost';
  probability: number;
}

const SERVICE_COLORS: Record<string, string> = {
  'landing-page': 'from-blue-500 to-cyan-400',
  'discord-bot': 'from-purple-500 to-pink-400',
  consulting: 'from-amber-500 to-orange-400',
  other: 'from-slate-500 to-slate-400',
};

const STATUS_COLORS: Record<string, string> = {
  lead: 'bg-slate-600',
  proposal: 'bg-blue-600',
  negotiation: 'bg-amber-600',
  won: 'bg-emerald-600',
  lost: 'bg-red-600',
};

async function getRevenueData(): Promise<RevenueData> {
  const fs = require('fs');
  const path = require('path');
  const filePath = path.join(process.cwd(), 'data', 'revenue.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return data;
}

async function getPipelineData(): Promise<PipelineItem[]> {
  // For now, return sample pipeline data
  // In production, this would come from a pipeline.json file
  return [
    { id: 'p1', client: 'Potential Client A', service: 'Landing Page', value: 400, status: 'proposal', probability: 40 },
    { id: 'p2', client: 'Lead from Reddit', service: 'Discord Bot', value: 250, status: 'lead', probability: 20 },
    { id: 'p3', client: 'Consulting Inquiry', service: 'AI Consulting', value: 800, status: 'negotiation', probability: 60 },
  ];
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function RevenuePage() {
  const revenue = await getRevenueData();
  const pipeline = await getPipelineData();

  const progress = (revenue.current / revenue.goal) * 100;
  const remaining = revenue.goal - revenue.current;

  // Calculate metrics
  const completedProjects = revenue.sources.filter(s => s.status === 'completed');
  const avgProjectValue = completedProjects.length > 0
    ? completedProjects.reduce((sum, s) => sum + s.amount, 0) / completedProjects.length
    : 0;

  // Revenue by service type
  const revenueByType: Record<string, number> = {};
  completedProjects.forEach(s => {
    revenueByType[s.type] = (revenueByType[s.type] || 0) + s.amount;
  });

  // Pipeline value
  const pipelineValue = pipeline.reduce((sum, p) => sum + p.value, 0);
  const weightedPipeline = pipeline.reduce((sum, p) => sum + (p.value * p.probability / 100), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Revenue Dashboard</h1>
          <p className="text-zinc-400 mt-1">Track progress toward $40K goal</p>
        </div>
        <div className="text-sm text-zinc-500">
          Last updated: {new Date(revenue.lastUpdated).toLocaleDateString()}
        </div>
      </div>

      {/* Main Progress */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">North Star Goal</h2>
            <p className="text-zinc-400 text-sm">Mac Studios for local inference</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">{formatCurrency(revenue.current)}</div>
            <div className="text-zinc-400 text-sm">of {formatCurrency(revenue.goal)}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-8 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-semibold text-white drop-shadow-lg">
              {progress.toFixed(1)}% Complete
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-zinc-400">
            {formatCurrency(remaining)} remaining
          </span>
          <span className="text-emerald-400">
            {((revenue.current / revenue.goal) * 100).toFixed(1)}% achieved
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="text-zinc-400 text-sm">Projects Delivered</div>
          <div className="text-2xl font-bold text-white mt-1">{completedProjects.length}</div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="text-zinc-400 text-sm">Avg Project Value</div>
          <div className="text-2xl font-bold text-white mt-1">{formatCurrency(avgProjectValue)}</div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="text-zinc-400 text-sm">Pipeline Value</div>
          <div className="text-2xl font-bold text-white mt-1">{formatCurrency(pipelineValue)}</div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
          <div className="text-zinc-400 text-sm">Weighted Pipeline</div>
          <div className="text-2xl font-bold text-white mt-1">{formatCurrency(weightedPipeline)}</div>
        </div>
      </div>

      {/* Revenue by Service Type */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Revenue by Service Type</h2>

        {Object.keys(revenueByType).length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            <div className="text-4xl mb-2">📊</div>
            <p>No completed projects yet</p>
            <p className="text-sm mt-1">Revenue breakdown will appear here after first delivery</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(revenueByType).map(([type, amount]) => {
              const percentage = (amount / revenue.current) * 100;
              return (
                <div key={type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-white capitalize">{type.replace('-', ' ')}</span>
                    <span className="text-zinc-400">{formatCurrency(amount)}</span>
                  </div>
                  <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${SERVICE_COLORS[type] || 'from-slate-500 to-slate-400'} rounded-full`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Service Type Legend */}
        <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-zinc-800">
          {Object.entries(SERVICE_COLORS).map(([type, gradient]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${gradient}`} />
              <span className="text-sm text-zinc-400 capitalize">{type.replace('-', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Milestones</h2>

        <div className="space-y-4">
          {revenue.milestones.map((milestone, index) => {
            const isNext = !milestone.achieved && (index === 0 || revenue.milestones[index - 1].achieved);
            const milestoneProgress = (revenue.current / milestone.amount) * 100;

            return (
              <div
                key={milestone.amount}
                className={`p-4 rounded-lg border ${
                  milestone.achieved
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : isNext
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : 'bg-zinc-800/50 border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      milestone.achieved
                        ? 'bg-emerald-500 text-white'
                        : 'bg-zinc-700 text-zinc-400'
                    }`}>
                      {milestone.achieved ? '✓' : `$${milestone.amount / 1000}K`}
                    </div>
                    <div>
                      <div className="font-medium text-white">{milestone.label}</div>
                      <div className="text-sm text-zinc-400">
                        {milestone.achieved && milestone.date
                          ? `Achieved ${new Date(milestone.date).toLocaleDateString()}`
                          : formatCurrency(milestone.amount) + ' target'}
                      </div>
                    </div>
                  </div>
                  {!milestone.achieved && (
                    <div className="text-right">
                      <div className="text-sm text-zinc-400">
                        {Math.min(100, milestoneProgress).toFixed(0)}% there
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Pipeline */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Active Pipeline</h2>

        {pipeline.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            <div className="text-4xl mb-2">🎯</div>
            <p>No active pipeline items</p>
            <p className="text-sm mt-1">Outreach will populate this list</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pipeline.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-8 rounded-full ${STATUS_COLORS[item.status]}`} />
                  <div>
                    <div className="font-medium text-white">{item.client}</div>
                    <div className="text-sm text-zinc-400">{item.service}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-white">{formatCurrency(item.value)}</div>
                  <div className="text-sm text-zinc-400">{item.probability}% probability</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pipeline Summary */}
        {pipeline.length > 0 && (
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-zinc-800">
            <span className="text-zinc-400">Total Pipeline</span>
            <div className="text-right">
              <span className="font-semibold text-white">{formatCurrency(pipelineValue)}</span>
              <span className="text-zinc-400 text-sm ml-2">
                ({formatCurrency(weightedPipeline)} weighted)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Recent Revenue */}
      {revenue.sources.length > 0 && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Revenue</h2>

          <div className="space-y-3">
            {revenue.sources.slice(-5).reverse().map((source) => (
              <div
                key={source.id}
                className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${SERVICE_COLORS[source.type]} flex items-center justify-center`}>
                    <span className="text-white text-lg">
                      {source.type === 'landing-page' ? '📄' :
                       source.type === 'discord-bot' ? '🤖' :
                       source.type === 'consulting' ? '💡' : '📦'}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-white">{source.client}</div>
                    <div className="text-sm text-zinc-400 capitalize">{source.type.replace('-', ' ')}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-emerald-400">+{formatCurrency(source.amount)}</div>
                  <div className="text-sm text-zinc-400">{new Date(source.date).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
