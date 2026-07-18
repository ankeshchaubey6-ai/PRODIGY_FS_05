"use client";

import {
  Users,
  FileText,
  MessageCircle,
  Heart,
  UserPlus,
  TrendingUp,
  Bookmark,
  Flag,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsGridProps {
  stats: {
    totalUsers: number;
    totalPosts: number;
    totalComments: number;
    totalLikes: number;
    newUsersToday: number;
    newPostsToday: number;
    newUsersThisWeek: number;
    newPostsThisWeek: number;
    pendingReports: number;
    totalFollows: number;
    totalBookmarks: number;
  };
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function StatsGrid({ stats }: StatsGridProps) {
  const CARDS = [
    {
      label: "Total Users",
      value: formatNum(stats.totalUsers),
      sub: `+${stats.newUsersToday} today · +${stats.newUsersThisWeek} this week`,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
    },
    {
      label: "Total Posts",
      value: formatNum(stats.totalPosts),
      sub: `+${stats.newPostsToday} today · +${stats.newPostsThisWeek} this week`,
      icon: FileText,
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
    },
    {
      label: "Total Comments",
      value: formatNum(stats.totalComments),
      sub: "Across all posts",
      icon: MessageCircle,
      color: "text-cyan-400",
      bg: "bg-cyan-400/10",
      border: "border-cyan-400/20",
    },
    {
      label: "Total Likes",
      value: formatNum(stats.totalLikes),
      sub: "Posts, comments & replies",
      icon: Heart,
      color: "text-red-400",
      bg: "bg-red-400/10",
      border: "border-red-400/20",
    },
    {
      label: "Total Follows",
      value: formatNum(stats.totalFollows),
      sub: "Follow relationships",
      icon: UserPlus,
      color: "text-green-400",
      bg: "bg-green-400/10",
      border: "border-green-400/20",
    },
    {
      label: "Total Bookmarks",
      value: formatNum(stats.totalBookmarks),
      sub: "Saved posts",
      icon: Bookmark,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      border: "border-yellow-400/20",
    },
    {
      label: "Pending Reports",
      value: formatNum(stats.pendingReports),
      sub: "Awaiting moderation",
      icon: Flag,
      color: stats.pendingReports > 0 ? "text-orange-400" : "text-muted-foreground",
      bg: stats.pendingReports > 0 ? "bg-orange-400/10" : "bg-muted/50",
      border: stats.pendingReports > 0 ? "border-orange-400/20" : "border-border",
      highlight: stats.pendingReports > 0,
    },
    {
      label: "Engagement Rate",
      value: stats.totalPosts > 0
        ? `${((stats.totalLikes / stats.totalPosts)).toFixed(1)}`
        : "0",
      sub: "Avg. likes per post",
      icon: TrendingUp,
      color: "text-pink-400",
      bg: "bg-pink-400/10",
      border: "border-pink-400/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={cn(
              "relative p-4 rounded-2xl border bg-card transition-all hover:-translate-y-0.5",
              card.border,
              card.highlight && "ring-1 ring-orange-400/30"
            )}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div
                className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                  card.bg
                )}
              >
                <Icon className={cn("w-4 h-4", card.color)} />
              </div>
              {card.highlight && (
                <span className="text-[10px] font-bold text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded-full border border-orange-400/20">
                  ACTION
                </span>
              )}
            </div>

            <p className="text-2xl font-bold text-foreground tabular-nums">
              {card.value}
            </p>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              {card.label}
            </p>
            <p className="text-[10px] text-muted-foreground/60 mt-1 truncate">
              {card.sub}
            </p>
          </div>
        );
      })}
    </div>
  );
}