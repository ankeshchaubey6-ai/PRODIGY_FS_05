"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User } from "@prisma/client";

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/users": "User Management",
  "/admin/posts": "Post Moderation",
  "/admin/analytics": "Analytics",
};

interface AdminHeaderProps {
  user: User;
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "Admin";

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3.5 border-b border-border bg-background/95 backdrop-blur-sm">
      <h2 className="font-semibold text-base text-foreground">{title}</h2>

      <div className="flex items-center gap-2">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-xl text-xs gap-1.5"
        >
          <Link href="/feed">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to SMP
          </Link>
        </Button>
      </div>
    </header>
  );
}