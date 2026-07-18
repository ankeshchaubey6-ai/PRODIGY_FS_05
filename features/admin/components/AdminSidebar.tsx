"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  BarChart3,
  Flag,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";

interface AdminSidebarProps {
  user: User;
}

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: ROUTES.adminDashboard,
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Users",
    href: ROUTES.adminUsers,
    icon: Users,
    exact: false,
  },
  {
    label: "Posts",
    href: ROUTES.adminPosts,
    icon: FileText,
    exact: false,
  },
  {
    label: "Analytics",
    href: ROUTES.adminAnalytics,
    icon: BarChart3,
    exact: false,
  },
];

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-border bg-card min-h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
        <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
          <Shield className="w-4 h-4 text-orange-400" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">Admin Panel</p>
          <p className="text-[10px] text-muted-foreground">SMP Platform</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Icon
                className="w-4 h-4 shrink-0"
                strokeWidth={isActive ? 2.5 : 2}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-1 border-t border-border pt-4">
        <Link
          href={ROUTES.feed}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          Back to app
        </Link>

        <div className="flex items-center gap-2.5 px-3 py-2">
          <UserAvatar user={user} size="xs" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">
              {user.name}
            </p>
            <p className="text-[10px] text-orange-400 font-medium">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}