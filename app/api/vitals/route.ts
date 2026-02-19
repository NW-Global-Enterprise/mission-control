import { NextResponse } from 'next/server';
import os from 'os';
import { execSync } from 'child_process';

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

function getDiskUsage(): { total: number; used: number; free: number; percent: number } {
  try {
    const platform = os.platform();

    if (platform === 'darwin' || platform === 'linux') {
      // Use df command for disk usage
      const output = execSync('df -k / | tail -1', { encoding: 'utf-8' });
      const parts = output.trim().split(/\s+/);

      // df output: Filesystem, 1K-blocks, Used, Available, Capacity, Mounted on
      const total = parseInt(parts[1]) * 1024; // Convert to bytes
      const used = parseInt(parts[2]) * 1024;
      const free = parseInt(parts[3]) * 1024;
      const percent = Math.round((used / total) * 100);

      return { total, used, free, percent };
    }

    // Fallback for Windows or other platforms
    return { total: 0, used: 0, free: 0, percent: 0 };
  } catch {
    return { total: 0, used: 0, free: 0, percent: 0 };
  }
}

function getCPUTemperature(): number | null {
  try {
    const platform = os.platform();

    if (platform === 'darwin') {
      // macOS - use osx-cpu-temp if available, otherwise return null
      try {
        const output = execSync('which osx-cpu-temp 2>/dev/null', { encoding: 'utf-8' });
        if (output.trim()) {
          const tempOutput = execSync('osx-cpu-temp', { encoding: 'utf-8' });
          const match = tempOutput.match(/(\d+\.?\d*)/);
          return match ? parseFloat(match[1]) : null;
        }
      } catch {
        // osx-cpu-temp not installed, return null
        return null;
      }
    }

    if (platform === 'linux') {
      // Linux - read from /sys/class/thermal
      try {
        const output = execSync('cat /sys/class/thermal/thermal_zone0/temp 2>/dev/null', { encoding: 'utf-8' });
        return Math.round(parseInt(output.trim()) / 1000);
      } catch {
        return null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function getCPUUsage(): number {
  // Get CPU usage by comparing idle time over a short interval
  const cpus1 = os.cpus();

  // Wait 100ms
  const start = Date.now();
  while (Date.now() - start < 100) {
    // Busy wait
  }

  const cpus2 = os.cpus();

  let totalIdle = 0;
  let totalTick = 0;

  cpus1.forEach((cpu, i) => {
    const cpu2 = cpus2[i];

    for (const type in cpu.times) {
      const key = type as keyof typeof cpu.times;
      totalTick += cpu2.times[key] - cpu.times[key];
    }
    totalIdle += cpu2.times.idle - cpu.times.idle;
  });

  const totalUsed = totalTick - totalIdle;
  const usage = Math.round((totalUsed / totalTick) * 100);

  return isNaN(usage) ? 0 : usage;
}

export async function GET() {
  try {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryPercent = Math.round((usedMemory / totalMemory) * 100);

    const diskUsage = getDiskUsage();
    const cpuTemp = getCPUTemperature();

    // For CPU usage, we'll use load average as a proxy (faster than interval method)
    const loadAvg = os.loadavg();
    const cpuCores = os.cpus().length;
    const cpuUsage = Math.min(100, Math.round((loadAvg[0] / cpuCores) * 100));

    const vitals: SystemVitals = {
      cpu: {
        usage: cpuUsage,
        cores: cpuCores,
        model: os.cpus()[0]?.model || 'Unknown',
        temperature: cpuTemp,
      },
      memory: {
        total: totalMemory,
        used: usedMemory,
        free: freeMemory,
        percent: memoryPercent,
      },
      disk: diskUsage,
      uptime: os.uptime(),
      loadAverage: loadAvg,
      platform: os.platform(),
      hostname: os.hostname(),
    };

    return NextResponse.json(vitals);
  } catch (error) {
    console.error('Error getting system vitals:', error);
    return NextResponse.json(
      { error: 'Failed to get system vitals' },
      { status: 500 }
    );
  }
}
