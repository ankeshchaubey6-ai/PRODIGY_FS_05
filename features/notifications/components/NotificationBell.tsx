"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

interface NotificationBellProps {
  initialCount: number;
  className?: string;
}

export function NotificationBell({
  initialCount,
  className,
}: NotificationBellProps) {
  const [count, setCount] = useState(initialCount);

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/notifications/count");
        if (res.ok) {
          const json = await res.json();
          setCount(json.count);
        }
      } catch {
        // silent
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  // Reset count when user visits notifications page
  useEffect(() => {
    const handler = () => setCount(0);
    window.addEventListener("notifications:mark-all-read", handler);
    return () =>
      window.removeEventListener("notifications:mark-all-read", handler);
  }, []);

  return (
    <Link
      href={ROUTES.notifications}
      className={cn("relative inline-flex items-center justify-center", className)}
    >
      <Bell className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-0.5 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}