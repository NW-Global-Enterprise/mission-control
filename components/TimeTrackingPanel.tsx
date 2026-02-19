'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, TrendingUp, CheckCircle2, Activity } from 'lucide-react'

interface TaskMetrics {
  avgTimeToStart: number
  avgTimeToReview: number
  avgTimeToComplete: number
  totalCompleted: number
  velocity: {
    tasksCompletedToday: number
    avgHoursPerTask: number
  } | null
  samples: {
    startToProgress: number
    progressToReview: number
    reviewToComplete: number
  }
}

interface TimeTrackingPanelProps {
  metrics: TaskMetrics | null
}

export default function TimeTrackingPanel({ metrics }: TimeTrackingPanelProps) {
  if (!metrics) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            Task Velocity
          </CardTitle>
        </CardHeader>
        <CardContent className="text-slate-400 text-sm">
          Loading metrics...
        </CardContent>
      </Card>
    )
  }

  const formatHours = (hours: number): string => {
    if (hours < 1) return `${Math.round(hours * 60)}m`
    if (hours < 24) return `${hours.toFixed(1)}h`
    return `${(hours / 24).toFixed(1)}d`
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          Task Velocity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Time Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-1">To Start</p>
            <p className="text-lg font-semibold text-blue-400">
              {formatHours(metrics.avgTimeToStart)}
            </p>
            <p className="text-xs text-slate-500">n={metrics.samples.startToProgress}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-1">To Review</p>
            <p className="text-lg font-semibold text-amber-400">
              {formatHours(metrics.avgTimeToReview)}
            </p>
            <p className="text-xs text-slate-500">n={metrics.samples.progressToReview}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-1">To Complete</p>
            <p className="text-lg font-semibold text-emerald-400">
              {formatHours(metrics.avgTimeToComplete)}
            </p>
            <p className="text-xs text-slate-500">n={metrics.samples.reviewToComplete}</p>
          </div>
        </div>

        {/* Velocity */}
        {metrics.velocity && (
          <div className="pt-3 border-t border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-slate-300">Velocity</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">
                  {metrics.velocity.avgHoursPerTask.toFixed(1)}h/task
                </p>
                <p className="text-xs text-slate-400">
                  {metrics.totalCompleted} completed
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottleneck Indicator */}
        {metrics.avgTimeToReview > metrics.avgTimeToStart * 2 && (
          <div className="p-2 bg-amber-500/10 rounded border border-amber-500/20">
            <p className="text-xs text-amber-400">
              ⚠️ Review stage is bottleneck ({formatHours(metrics.avgTimeToReview)} avg)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
