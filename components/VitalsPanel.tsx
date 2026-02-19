'use client';

import { useState, useEffect } from 'react';

interface SystemVitals {
  cpu: {
    usage: number;
    cores: number;
    model: string;
    temperature: number | null;
  };
  memory: {
    total: number;
    used: number;
    free: number;
    percent: number;
  };
  disk: {
    total: number;
    used: number;
    free: number;
    percent: number;
  };
  uptime: number;
  loadAverage: number[];
  platform: string;
  hostname: string;
}

function formatBytes(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(1)} GB`;
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

function VitalBar({ label, value, max = 100, color = 'purple' }: {
  label: string;
  value: number;
  max?: number;
  color?: 'purple' | 'green' | 'orange' | 'red';
}) {
  const percent = Math.min(100, (value / max) * 100);

  const colorClasses = {
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
  };

  const bgColorClasses = {
    purple: 'bg-purple-500/20',
    green: 'bg-green-500/20',
    orange: 'bg-orange-500/20',
    red: 'bg-red-500/20',
  };

  // Dynamic color based on percentage
  const getColor = () => {
    if (percent >= 90) return 'red';
    if (percent >= 75) return 'orange';
    return color;
  };

  const dynamicColor = getColor();

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-zinc-400">{label}</span>
        <span className="text-zinc-300 font-mono">{value.toFixed(0)}%</span>
      </div>
      <div className={`h-2 rounded-full ${bgColorClasses[dynamicColor]}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClasses[dynamicColor]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function VitalsPanel() {
  const [vitals, setVitals] = useState<SystemVitals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVitals = async () => {
      try {
        const response = await fetch('/api/vitals');
        if (!response.ok) {
          throw new Error('Failed to fetch vitals');
        }
        const data = await response.json();
        setVitals(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchVitals();
    const interval = setInterval(fetchVitals, 5000); // Update every 5s

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          System Vitals
        </h3>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-zinc-800 rounded w-3/4" />
          <div className="h-4 bg-zinc-800 rounded w-1/2" />
          <div className="h-4 bg-zinc-800 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (error || !vitals) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">
          System Vitals
        </h3>
        <p className="text-red-400 text-sm">{error || 'No data available'}</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
          System Vitals
        </h3>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-zinc-500">Live</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* CPU */}
        <div className="space-y-2">
          <VitalBar
            label="CPU Usage"
            value={vitals.cpu.usage}
            color="purple"
          />
          <div className="flex justify-between text-xs text-zinc-500">
            <span>{vitals.cpu.cores} cores</span>
            {vitals.cpu.temperature && (
              <span>{vitals.cpu.temperature}°C</span>
            )}
          </div>
        </div>

        {/* Memory */}
        <div className="space-y-2">
          <VitalBar
            label="Memory"
            value={vitals.memory.percent}
            color="green"
          />
          <div className="flex justify-between text-xs text-zinc-500">
            <span>{formatBytes(vitals.memory.used)} / {formatBytes(vitals.memory.total)}</span>
          </div>
        </div>

        {/* Disk */}
        <div className="space-y-2">
          <VitalBar
            label="Disk"
            value={vitals.disk.percent}
            color="orange"
          />
          <div className="flex justify-between text-xs text-zinc-500">
            <span>{formatBytes(vitals.disk.used)} / {formatBytes(vitals.disk.total)}</span>
          </div>
        </div>

        {/* System Info */}
        <div className="pt-3 border-t border-zinc-800 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Uptime</span>
            <span className="text-zinc-400 font-mono">{formatUptime(vitals.uptime)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Host</span>
            <span className="text-zinc-400">{vitals.hostname}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-zinc-500">Platform</span>
            <span className="text-zinc-400 capitalize">{vitals.platform}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
