"use client";

import { useState } from "react";
import { Hash, Users, TrendingUp, PieChart } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatCount } from "@/lib/utils";

interface DayData {
  date: string;
  count: number;
}

interface AnalyticsChartsProps {
  dailySignups: DayData[];
  dailyPosts: DayData[];
  dailyLikes: DayData[];
  topHashtags: { name: string; count: number }[];
  topUsers: {
    id: string;
    name: string;
    username: string;
    avatarUrl: string | null;
    isVerified: boolean;
    _count: { recvFollows: number; posts: number; likes: number };
  }[];
  visibilityBreakdown: { visibility: string; count: number }[];
}

type Metric = "signups" | "posts" | "likes";

const METRIC_CONFIG = {
  signups: { label: "New Users", color: "bg-blue-500", textColor: "text-blue-400" },
  posts: { label: "New Posts", color: "bg-violet-500", textColor: "text-violet-400" },
  likes: { label: "New Likes", color: "bg-red-500", textColor: "text-red-400" },
};

const VISIBILITY_COLORS: Record<string, string> = {
  PUBLIC: "bg-green-500",
  FOLLOWERS: "bg-blue-500",
  PRIVATE: "bg-zinc-500",
};

export function AnalyticsCharts({
  dailySignups,
  dailyPosts,
  dailyLikes,
  topHashtags,
  topUsers,
  visibilityBreakdown,
}: AnalyticsChartsProps) {
  const [metric, setMetric] = useState<Metric>("signups");

  const dataMap: Record<Metric, DayData[]> = {
    signups: dailySignups,
    posts: dailyPosts,
    likes: dailyLikes,
  };

  const data = dataMap[metric];
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const totalVis = visibilityBreakdown.reduce((s, r) => s + r.count, 0);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en", { month: "short", day: "numeric" });

  return (
    <div className="space-y-6">
      {/* Main line chart */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-foreground">
              30-Day Platform Metrics
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Daily breakdown
            </p>
          </div>

          <div className="flex bg-muted rounded-xl p-1 gap-1">
            {(Object.keys(METRIC_CONFIG) as Metric[]).map((m) => (
              <button
                key={m}
                onClick={() => setMetric(m)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  metric === m
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {METRIC_CONFIG[m].label}
              </button>
            ))}
          </div>
        </div>

        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No data for this period</p>
          </div>
        ) : (
          <div className="h-48 flex items-end gap-1">
            {data.map((day, i) => {
              const pct = (day.count / maxVal) * 100;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-1 group"
                >
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-popover border border-border rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap pointer-events-none">
                    {day.count}
                  </div>
                  <div className="relative w-full flex flex-col justify-end h-40">
                    <div
                      className={cn(
                        "w-full rounded-t-md transition-all duration-300 group-hover:opacity-80",
                        METRIC_CONFIG[metric].color
                      )}
                      style={{ height: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                  {(i === 0 ||
                    i === Math.floor(data.length / 2) ||
                    i === data.length - 1) && (
                    <p className="text-[9px] text-muted-foreground">
                      {formatDate(day.date)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top hashtags */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Hash className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">
              Top Hashtags
            </h3>
          </div>
          <div className="space-y-3">
            {topHashtags.map((tag, i) => {
              const pct =
                topHashtags[0].count > 0
                  ? (tag.count / topHashtags[0].count) * 100
                  : 0;
              return (
                <div key={tag.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground font-medium">
                      <span className="text-muted-foreground mr-1">
                        #{i + 1}
                      </span>
                      #{tag.name}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatCount(tag.count)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top users */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">
              Top Creators
            </h3>
          </div>
          <div className="space-y-3">
            {topUsers.slice(0, 7).map((user, i) => (
              <div key={user.id} className="flex items-center gap-2.5">
                <span className="text-[10px] text-muted-foreground font-mono w-4 shrink-0">
                  {i + 1}
                </span>
                <UserAvatar user={user} size="xs" showVerified={false} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatCount(user._count.recvFollows)} followers
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visibility breakdown */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">
              Post Visibility
            </h3>
          </div>

          <div className="space-y-3">
            {visibilityBreakdown.map((item) => {
              const pct =
                totalVis > 0
                  ? Math.round((item.count / totalVis) * 100)
                  : 0;
              return (
                <div key={item.visibility} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground font-medium capitalize">
                      {item.visibility.toLowerCase()}
                    </span>
                    <span className="text-muted-foreground">
                      {formatCount(item.count)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        VISIBILITY_COLORS[item.visibility] ?? "bg-muted-foreground"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Total:{" "}
              <span className="font-semibold text-foreground">
                {formatCount(totalVis)} posts
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}