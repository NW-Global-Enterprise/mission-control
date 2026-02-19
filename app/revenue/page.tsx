import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Revenue Dashboard | Mission Control',
  description: 'Track revenue progress toward $40K goal',
};

interface RevenueData {
  goal: number;
  currentRevenue: number;
  ytdRevenue: number;
  projectsDelivered: number;
  pipeline: {
    leads: number;
    inProgress: number;
    completed: number;
  };
  serviceTypes: {
    name: string;
    minPrice: number;
    maxPrice: number;
    count: number;
    hourly?: boolean;
  }[];
}

async function getRevenueData(): Promise<RevenueData> {
  const fs = await import('fs');
  const path = await import('path');
  const filePath = path.join(process.cwd(), 'data', 'revenue.json');
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return {
      goal: data.goal ?? 40000,
      currentRevenue: data.currentRevenue ?? 0,
      ytdRevenue: data.ytdRevenue ?? 0,
      projectsDelivered: data.projectsDelivered ?? 0,
      pipeline: data.pipeline ?? { leads: 0, inProgress: 0, completed: 0 },
      serviceTypes: data.serviceTypes ?? [],
    };
  } catch {
    return {
      goal: 40000,
      currentRevenue: 0,
      ytdRevenue: 0,
      projectsDelivered: 0,
      pipeline: { leads: 0, inProgress: 0, completed: 0 },
      serviceTypes: [],
    };
  }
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
  const revenue = getRevenueData();
  const data = await revenue;
  const progress = data.goal > 0 ? (data.currentRevenue / data.goal) * 100 : 0;
  const remaining = data.goal - data.currentRevenue;
  const totalPipeline = data.pipeline.leads + data.pipeline.inProgress + data.pipeline.completed;

  return (
    <div className="space-y-6 page-transition">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/30">
            💰 REVENUE
          </span>
          <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground border border-border">
            {formatCurrency(data.goal)} GOAL
          </span>
        </div>
        <h1 className="text-3xl font-bold mt-3">Revenue Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Track progress toward the {formatCurrency(data.goal)} goal for Mac Studio infrastructure.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Goal Progress</h2>
          <span className="text-2xl font-bold text-emerald-400">
            {formatCurrency(data.currentRevenue)}
            <span className="text-sm text-muted-foreground font-normal"> / {formatCurrency(data.goal)}</span>
          </span>
        </div>
        <div className="h-4 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>{progress.toFixed(1)}% complete</span>
          <span>{formatCurrency(remaining)} remaining</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <p className="text-sm text-muted-foreground">Current Revenue</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{formatCurrency(data.currentRevenue)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <p className="text-sm text-muted-foreground">YTD Revenue</p>
          <p className="text-2xl font-bold text-foreground mt-1">{formatCurrency(data.ytdRevenue)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <p className="text-sm text-muted-foreground">Projects Delivered</p>
          <p className="text-2xl font-bold text-foreground mt-1">{data.projectsDelivered}</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-5">
          <p className="text-sm text-muted-foreground">Pipeline Total</p>
          <p className="text-2xl font-bold text-foreground mt-1">{totalPipeline}</p>
        </div>
      </div>

      {/* Pipeline Breakdown */}
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <h2 className="text-lg font-semibold mb-4">Pipeline</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
            <p className="text-sm text-blue-400">Leads</p>
            <p className="text-2xl font-bold text-blue-300 mt-1">{data.pipeline.leads}</p>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
            <p className="text-sm text-amber-400">In Progress</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">{data.pipeline.inProgress}</p>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-sm text-emerald-400">Completed</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">{data.pipeline.completed}</p>
          </div>
        </div>
      </div>

      {/* Service Types */}
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <h2 className="text-lg font-semibold mb-4">Service Pricing</h2>
        <div className="space-y-3">
          {data.serviceTypes.map((service) => (
            <div key={service.name} className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-4">
              <div>
                <p className="font-medium">{service.name}</p>
                <p className="text-sm text-muted-foreground">
                  {service.count} delivered
                  {service.hourly ? ' (hourly rate)' : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">
                  {formatCurrency(service.minPrice)} – {formatCurrency(service.maxPrice)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {service.hourly ? 'per hour' : 'per project'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Milestones */}
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <h2 className="text-lg font-semibold mb-4">Milestones</h2>
        <div className="space-y-3">
          {[
            { amount: 500, label: 'First paid project' },
            { amount: 2000, label: 'Consistent monthly income' },
            { amount: 5000, label: 'Part-time income replacement' },
            { amount: 10000, label: 'Full-time income level' },
            { amount: 20000, label: 'First Mac Studio' },
            { amount: 40000, label: 'Both Mac Studios — full infrastructure' },
          ].map((milestone) => {
            const achieved = data.currentRevenue >= milestone.amount;
            return (
              <div key={milestone.amount} className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full ${achieved ? 'bg-emerald-400' : 'bg-muted-foreground/30'}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={achieved ? 'text-foreground' : 'text-muted-foreground'}>
                      {milestone.label}
                    </span>
                    <span className={`text-sm font-medium ${achieved ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                      {formatCurrency(milestone.amount)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
