"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusSquare, Bookmark, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { useState } from "react";
import { CreatePostDialog } from "@/features/posts/components/CreatePostDialog";
import type { User as PrismaUser } from "@prisma/client";

interface MobileNavProps {
  user: PrismaUser;
  unreadCount: number;
}

export function MobileNav({ user, unreadCount }: MobileNavProps) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);

  const NAV_ITEMS = [
    { label: "Home", href: ROUTES.feed, icon: Home },
    { label: "Explore", href: ROUTES.explore, icon: Compass },
    { label: "Create", href: null, icon: PlusSquare, isCreate: true },
    { label: "Saved", href: ROUTES.bookmarks, icon: Bookmark },
    {
      label: "Profile",
      href: ROUTES.profile(user.username),
      icon: User,
    },
  ];

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-border">
        <div className="flex items-center justify-around px-2 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            if (item.isCreate) {
              return (
                <button
                  key="create"
                  onClick={() => setCreateOpen(true)}
                  className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-md shadow-primary/20">
                    <PlusSquare className="w-5 h-5 text-white" strokeWidth={2} />
                  </div>
                </button>
              );
            }

            const isActive = item.href
              ? item.href === ROUTES.feed
                ? pathname === item.href
                : pathname.startsWith(item.href)
              : false;

            return (
              <Link
                key={item.href}
                href={item.href!}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 p-2 rounded-xl transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CreatePostDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}