'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, Target, CheckCircle2, XCircle, Circle } from 'lucide-react'

interface ValueMetrics {
  totalTasks: number
  withOutcomes: number
  valueGenerated: number
  busywork: number
}

interface ValuePanelProps {
  metrics: ValueMetrics
}

export default function ValuePanel({ metrics }: ValuePanelProps) {
  const valueRatio = metrics.withOutcomes > 0 
    ? Math.round((metrics.valueGenerated / metrics.withOutcomes) * 100) 
    : 0

  const busyworkRatio = metrics.withOutcomes > 0
    ? Math.round((metrics.busywork / metrics.withOutcomes) * 100)
    : 0

  const pendingCount = metrics.totalTasks - metrics.withOutcomes
  const mixedCount = metrics.withOutcomes - metrics.valueGenerated - metrics.busywork

  return (
    <Card className="overflow-hidden border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-slate-900/40 to-emerald-950/20">
      <CardHeader className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-base">Value vs Busywork</CardTitle>
              <CardDescription>Are tasks generating real value or just motion?</CardDescription>
            </div>
          </div>
          <Badge variant="success" className="gap-1">
            Outcome Tracking
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-0">
        <div className="grid gap-3 text-xs md:grid-cols-5">
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <p className="text-muted-foreground">Value</p>
            <p className="mt-1 text-lg font-semibold text-emerald-400">{metrics.valueGenerated}</p>
            <p className="text-[10px] text-muted-foreground">Real impact</p>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <p className="text-muted-foreground">Mixed</p>
            <p className="mt-1 text-lg font-semibold text-amber-400">{Math.max(0, mixedCount)}</p>
            <p className="text-[10px] text-muted-foreground">Some value</p>
          </div>
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <p className="text-muted-foreground">Busywork</p>
            <p className="mt-1 text-lg font-semibold text-red-400">{metrics.busywork}</p>
            <p className="text-[10px] text-muted-foreground">No real impact</p>
          </div>
          <div className="rounded-lg border border-slate-500/20 bg-slate-500/5 p-3">
            <p className="text-muted-foreground">Pending</p>
            <p className="mt-1 text-lg font-semibold text-slate-400">{pendingCount}</p>
            <p className="text-[10px] text-muted-foreground">Not yet rated</p>
          </div>
          <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3">
            <p className="text-muted-foreground">Value Rate</p>
            <p className="mt-1 text-lg font-semibold text-indigo-400">{valueRatio}%</p>
            <p className="text-[10px] text-muted-foreground">Of rated tasks</p>
          </div>
        </div>

        {/* Progress bars */}
        <div className="mt-4 space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Value Generated</span>
              <span className="text-emerald-400">{valueRatio}%</span>
            </div>
            <div className="w-full bg-slate-700/50 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full transition-all"
                style={{ width: `${valueRatio}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Busywork Ratio</span>
              <span className="text-red-400">{busyworkRatio}%</span>
            </div>
            <div className="w-full bg-slate-700/50 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-red-500 to-red-400 h-2 rounded-full transition-all"
                style={{ width: `${busyworkRatio}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-white/10 bg-muted/15 p-3 text-xs">
          <p className="font-medium text-foreground">🤔 Why This Matters</p>
          <p className="mt-1 text-muted-foreground">
            Per @ejae_dev: Mission statements can generate busywork that feels productive but isn&apos;t.
            This panel tracks whether tasks actually move us toward our $40K goal or just create motion.
            Rate completed tasks with <code className="px-1 rounded bg-muted-foreground/20">outcome: value | busywork | mixed</code>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
