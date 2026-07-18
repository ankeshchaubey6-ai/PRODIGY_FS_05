"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface DayData {
  date: string;
  count: number;
}

interface PlatformChartProps {
  dailyUsers: DayData[];
  dailyPosts: DayData[];
}

type ChartMetric = "users" | "posts";

export function PlatformChart({
  dailyUsers,
  dailyPosts,
}: PlatformChartProps) {
  const [metric, setMetric] = useState<ChartMetric>("users");

  const data = metric === "users" ? dailyUsers : dailyPosts;
  const maxVal = Math.max(...data.map((d) => d.count), 1);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en", { month: "short", day: "numeric" });
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-semibold text-foreground">
            Platform Growth
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Last 7 days
          </p>
        </div>

        {/* Metric toggle */}
        <div className="flex bg-muted rounded-xl p-1 gap-1">
          {(["users", "posts"] as ChartMetric[]).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize",
                metric === m
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            No data yet for this period
          </p>
        </div>
      ) : (
        <div className="h-48 flex items-end gap-2">
          {data.map((day, i) => {
            const heightPct = maxVal > 0 ? (day.count / maxVal) * 100 : 0;
            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center gap-1.5 group"
              >
                {/* Tooltip */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-popover border border-border rounded-lg px-2 py-1 text-xs font-medium text-foreground whitespace-nowrap pointer-events-none">
                  {day.count} {metric}
                </div>

                {/* Bar */}
                <div className="relative w-full flex flex-col justify-end h-40">
                  <div
                    className={cn(
                      "w-full rounded-t-lg transition-all duration-500 group-hover:opacity-80",
                      metric === "users"
                        ? "bg-blue-500"
                        : "bg-violet-500"
                    )}
                    style={{
                      height: `${Math.max(heightPct, 4)}%`,
                      opacity: 0.7 + (i / data.length) * 0.3,
                    }}
                  />
                </div>

                {/* Label */}
                <p className="text-[9px] text-muted-foreground truncate w-full text-center">
                  {formatDate(day.date)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border">
        <div
          className={cn(
            "w-2.5 h-2.5 rounded-sm",
            metric === "users" ? "bg-blue-500" : "bg-violet-500"
          )}
        />
        <p className="text-xs text-muted-foreground capitalize">
          New {metric} per day
        </p>
      </div>
    </div>
  );
}