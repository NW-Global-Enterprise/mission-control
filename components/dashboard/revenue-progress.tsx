"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RevenueData {
  goal: number;
  current: number;
  currency: string;
  milestones: Array<{
    amount: number;
    label: string;
    achieved: boolean;
    date: string | null;
  }>;
  lastUpdated: string;
}

export function RevenueProgress() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    fetch("/data/revenue.json")
      .then((res) => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!data) return null;

  const percentage = Math.min((data.current / data.goal) * 100, 100);
  const formattedGoal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: data.currency,
    maximumFractionDigits: 0,
  }).format(data.goal);

  const formattedCurrent = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: data.currency,
    maximumFractionDigits: 0,
  }).format(data.current);

  return (
    <Card className="border-white/15 overflow-hidden">
      <CardHeader className="p-6 pb-3">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            North Star
          </span>
          <Badge variant="default" className="text-xs">
            {formattedGoal} Goal
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-1 space-y-4">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{formattedCurrent}</span>
          </div>
          <div className="h-3 bg-muted/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-full transition-all duration-1000 ease-out"
              style={{ width: animated ? `${percentage}%` : "0%" }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">
            {percentage.toFixed(1)}% complete
          </p>
        </div>

        {/* Milestones */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Milestones</p>
          {data.milestones.map((milestone, i) => (
            <div
              key={i}
              className={`flex items-center justify-between text-sm py-1.5 px-2 rounded-lg transition-colors ${
                milestone.achieved
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/30"
              }`}
            >
              <span className="flex items-center gap-2">
                {milestone.achieved ? "✓" : "○"} {milestone.label}
              </span>
              <span className="text-xs opacity-70">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: data.currency,
                  maximumFractionDigits: 0,
                }).format(milestone.amount)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
