"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { User } from "@prisma/client";

interface NavbarProps {
  user: User;
  unreadCount: number;
}

const PAGE_TITLES: Record<string, string> = {
  "/feed": "Home",
  "/explore": "Explore",
  "/notifications": "Notifications",
  "/bookmarks": "Bookmarks",
  "/search": "Search",
};

export function Navbar({ user, unreadCount }: NavbarProps) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "SMP";

  return (
    <header className="md:hidden sticky top-0 z-40 glass border-b border-border">
      <div className="flex items-center justify-between px-4 h-14">
        {/* Left: logo or page title */}
        <div className="flex items-center gap-2">
          <Link href={ROUTES.feed} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-gradient flex items-center justify-center">
              <span className="text-white font-bold text-xs">S</span>
            </div>
          </Link>
          <h1 className="font-semibold text-foreground">{title}</h1>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          <Link
            href={ROUTES.search}
            className={cn(
              "p-2 rounded-xl transition-colors",
              pathname === ROUTES.search
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Search className="w-5 h-5" />
          </Link>

          <Link
            href={ROUTES.notifications}
            className={cn(
              "relative p-2 rounded-xl transition-colors",
              pathname === ROUTES.notifications
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-0.5 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          <Link href={ROUTES.profile(user.username)} className="ml-1">
            <UserAvatar user={user} size="xs" />
          </Link>
        </div>
      </div>
    </header>
  );
}