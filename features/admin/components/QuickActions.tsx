"use client";

import Link from "next/link";
import {
  Users,
  FileText,
  BarChart3,
  Flag,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface QuickActionsProps {
  pendingReports: number;
}

export function QuickActions({ pendingReports }: QuickActionsProps) {
  const actions = [
    {
      label: "Manage Users",
      description: "View, search, and manage user accounts",
      href: ROUTES.adminUsers,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
    },
    {
      label: "Moderate Posts",
      description: "Review and remove flagged content",
      href: ROUTES.adminPosts,
      icon: FileText,
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
    },
    {
      label: "View Analytics",
      description: "Platform growth and engagement data",
      href: ROUTES.adminAnalytics,
      icon: BarChart3,
      color: "text-green-400",
      bg: "bg-green-400/10",
      border: "border-green-400/20",
    },
    {
      label: "Report Queue",
      description: `${pendingReports} pending reports`,
      href: ROUTES.adminPosts,
      icon: Flag,
      color: pendingReports > 0 ? "text-orange-400" : "text-muted-foreground",
      bg: pendingReports > 0 ? "bg-orange-400/10" : "bg-muted/50",
      border: pendingReports > 0 ? "border-orange-400/20" : "border-border",
      badge: pendingReports > 0 ? pendingReports : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.href + action.label}
            href={action.href}
            className={cn(
              "group relative flex flex-col gap-3 p-4 rounded-2xl border bg-card hover:-translate-y-0.5 hover:shadow-md transition-all",
              action.border
            )}
          >
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center",
                action.bg
              )}
            >
              <Icon className={cn("w-4 h-4", action.color)} />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-foreground">
                  {action.label}
                </p>
                {action.badge !== undefined && (
                  <span className="min-w-[18px] h-4 px-1 bg-orange-400 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {action.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {action.description}
              </p>
            </div>

            <ExternalLink className="absolute top-3.5 right-3.5 w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
          </Link>
        );
      })}
    </div>
  );
}