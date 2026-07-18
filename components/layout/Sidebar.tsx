"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import {
  Home,
  Compass,
  Bell,
  Bookmark,
  Search,
  User,
  Settings,
  LogOut,
  PlusSquare,
  Shield,
} from "lucide-react";
import { SignOutButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";
import { useState } from "react";
import { CreatePostDialog } from "@/features/posts/components/CreatePostDialog";

interface SidebarProps {
  user: User & {
    _count: {
      posts: number;
      sentFollows: number;
      recvFollows: number;
    };
  };
  unreadCount: number;
}

export function Sidebar({ user, unreadCount }: SidebarProps) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);

  const NAV_ITEMS = [
    {
      label: "Home",
      href: ROUTES.feed,
      icon: Home,
    },
    {
      label: "Explore",
      href: ROUTES.explore,
      icon: Compass,
    },
    {
      label: "Notifications",
      href: ROUTES.notifications,
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      label: "Bookmarks",
      href: ROUTES.bookmarks,
      icon: Bookmark,
    },
    {
      label: "Search",
      href: ROUTES.search,
      icon: Search,
    },
    {
      label: "Profile",
      href: ROUTES.profile(user.username),
      icon: User,
    },
  ];

  return (
    <>
      <aside className="hidden md:flex flex-col w-16 lg:w-64 xl:w-72 shrink-0 h-screen sticky top-0 py-4 pr-2 lg:pr-4 overflow-y-auto scrollbar-hide">
        {/* Logo */}
        <Link
          href={ROUTES.feed}
          className="flex items-center gap-3 px-3 py-2 mb-4 rounded-xl hover:bg-accent transition-colors group"
        >
          <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-md shadow-primary/20 shrink-0 group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="hidden lg:block font-bold text-xl text-foreground">
            SMP
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === ROUTES.feed
                ? pathname === item.href
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                <div className="relative shrink-0">
                  <Icon
                    className={cn(
                      "w-5 h-5 transition-transform group-hover:scale-110",
                      isActive && "text-primary"
                    )}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </div>
                <span className="hidden lg:block text-sm">{item.label}</span>
              </Link>
            );
          })}

          {/* Create post button */}
          <button
            onClick={() => setCreateOpen(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-150 group"
          >
            <PlusSquare
              className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110"
              strokeWidth={2}
            />
            <span className="hidden lg:block text-sm">Create</span>
          </button>

          {/* Admin link */}
          {user.role === "ADMIN" && (
            <Link
              href={ROUTES.adminDashboard}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group",
                pathname.startsWith("/admin")
                  ? "bg-orange-500/10 text-orange-400 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Shield className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" />
              <span className="hidden lg:block text-sm">Admin</span>
            </Link>
          )}
        </nav>

        {/* Bottom section */}
        <div className="mt-4 space-y-1 border-t border-border pt-4">
          <Link
            href="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors group"
          >
            <Settings className="w-5 h-5 shrink-0 group-hover:rotate-45 transition-transform duration-300" />
            <span className="hidden lg:block text-sm">Settings</span>
          </Link>

          {/* User info + sign out */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-colors group cursor-pointer">
            <Link
              href={ROUTES.profile(user.username)}
              className="flex items-center gap-3 flex-1 min-w-0"
            >
              <UserAvatar user={user} size="sm" showVerified className="shrink-0" />
              <div className="hidden lg:block min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {user.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  @{user.username}
                </p>
              </div>
            </Link>
            <SignOutButton>
              <button
                className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </SignOutButton>
          </div>
        </div>
      </aside>

      {/* Create post dialog */}
      <CreatePostDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}