"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { NotificationItem } from "@/features/notifications/components/NotificationItem";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Loader2 } from "lucide-react";
import { demoNotifications } from "@/lib/demo-data";
import type { NotificationWithDetails } from "@/types";

interface NotificationListProps {
  initialNotifications: NotificationWithDetails[];
  hasMore: boolean;
  nextCursor?: string;
  currentUserId: string;
}

export function NotificationList({
  initialNotifications,
  hasMore: initialHasMore,
  nextCursor: initialCursor,
  currentUserId,
}: NotificationListProps) {
  const [notifications, setNotifications] = useState<NotificationWithDetails[]>(
    initialNotifications.length > 0 ? initialNotifications : demoNotifications
  );
  const [nextCursor, setNextCursor] = useState<string | undefined>(
    initialCursor
  );
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  // Mark visible unread notifications as read
  useEffect(() => {
    const unreadIds = initialNotifications
      .filter((n) => !n.isRead)
      .map((n) => n.id);

    if (unreadIds.length > 0) {
      fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: unreadIds }),
      }).catch(() => {});
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !nextCursor) return;
    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/notifications?cursor=${nextCursor}&limit=20`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();

      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        return [
          ...prev,
          ...json.data.filter(
            (n: NotificationWithDetails) => !existingIds.has(n.id)
          ),
        ];
      });
      setNextCursor(json.nextCursor);
      setHasMore(json.hasMore);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, nextCursor]);

  useEffect(() => {
    if (inView) loadMore();
  }, [inView, loadMore]);

  const handleMarkRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  // Listen for mark-all-read events
  useEffect(() => {
    const handler = () => handleMarkAllRead();
    window.addEventListener("notifications:mark-all-read", handler);
    return () =>
      window.removeEventListener("notifications:mark-all-read", handler);
  }, []);

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={<Bell className="w-12 h-12" />}
        title="No notifications yet"
        description="When someone likes your post, follows you, or mentions you, it'll show up here."
        className="py-24"
      />
    );
  }

  // Group notifications by date
  const groups = groupByDate(notifications);

  return (
    <div>
      {groups.map(({ label, items }) => (
        <div key={label}>
          {/* Date group header */}
          <div className="px-4 py-2 bg-muted/30 border-b border-border sticky top-[57px] md:top-[53px] z-10">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {label}
            </p>
          </div>

          {/* Notifications in group */}
          <div className="divide-y divide-border">
            {items.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={handleMarkRead}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Infinite scroll trigger */}
      <div ref={ref} className="py-6 flex justify-center">
        {isLoading && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && notifications.length > 0 && (
          <p className="text-sm text-muted-foreground">
            You're all caught up ✓
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function groupByDate(
  notifications: NotificationWithDetails[]
): { label: string; items: NotificationWithDetails[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const thisWeek = new Date(today);
  thisWeek.setDate(thisWeek.getDate() - 7);

  const groups: Record<string, NotificationWithDetails[]> = {};

  for (const n of notifications) {
    const d = new Date(n.createdAt);
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    let label: string;
    if (day >= today) {
      label = "Today";
    } else if (day >= yesterday) {
      label = "Yesterday";
    } else if (day >= thisWeek) {
      label = "This week";
    } else {
      label = "Earlier";
    }

    if (!groups[label]) groups[label] = [];
    groups[label].push(n);
  }

  const order = ["Today", "Yesterday", "This week", "Earlier"];
  return order
    .filter((label) => groups[label]?.length > 0)
    .map((label) => ({ label, items: groups[label] }));
}