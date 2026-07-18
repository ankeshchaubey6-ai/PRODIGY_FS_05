"use client";

import Link from "next/link";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDate } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { Flag, FileText, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface RecentActivityProps {
  activity: {
    recentUsers: {
      id: string;
      name: string;
      username: string;
      avatarUrl: string | null;
      createdAt: Date;
      isVerified: boolean;
    }[];
    recentPosts: {
      id: string;
      content: string;
      createdAt: Date;
      author: {
        name: string;
        username: string;
        avatarUrl: string | null;
      };
      _count: { likes: number; comments: number };
    }[];
    recentReports: {
      id: string;
      reason: string;
      createdAt: Date;
      reporter: {
        name: string;
        username: string;
        avatarUrl: string | null;
      };
      post: { id: string; content: string } | null;
    }[];
  };
}

type Tab = "users" | "posts" | "reports";

export function RecentActivity({ activity }: RecentActivityProps) {
  const tabs: { id: Tab; label: string; icon: React.ElementType; count: number }[] = [
    { id: "users", label: "Users", icon: UserPlus, count: activity.recentUsers.length },
    { id: "posts", label: "Posts", icon: FileText, count: activity.recentPosts.length },
    { id: "reports", label: "Reports", icon: Flag, count: activity.recentReports.length },
  ];

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-4 py-3.5 border-b border-border">
        <h3 className="font-semibold text-foreground text-sm">
          Recent Activity
        </h3>
      </div>

      {/* Recent users */}
      <div className="px-3 py-2">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-1">
          New Users
        </p>
        {activity.recentUsers.map((user) => (
          <Link
            key={user.id}
            href={ROUTES.profile(user.username)}
            className="flex items-center gap-2.5 px-1 py-2 rounded-xl hover:bg-accent transition-colors group"
          >
            <UserAvatar user={user} size="xs" showVerified={false} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">
                {user.name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {formatDate(user.createdAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent reports */}
      {activity.recentReports.length > 0 && (
        <div className="px-3 py-2 border-t border-border">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-1 flex items-center gap-1">
            <Flag className="w-3 h-3 text-orange-400" />
            Pending Reports
          </p>
          {activity.recentReports.map((report) => (
            <div
              key={report.id}
              className="px-1 py-2 rounded-xl hover:bg-accent transition-colors"
            >
              <div className="flex items-center gap-2">
                <UserAvatar
                  user={report.reporter}
                  size="xs"
                  showVerified={false}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    {report.reporter.name}
                  </p>
                  <p className="text-[10px] text-orange-400 font-medium">
                    {report.reason.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}