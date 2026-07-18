import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { getCurrentUser } from "@/lib/clerk";
import { prisma } from "@/lib/prisma";
import { NotificationList } from "@/features/notifications/components/NotificationList";
import { MarkAllReadButton } from "@/features/notifications/components/MarkAllReadButton";

export const metadata: Metadata = {
  title: "Notifications",
};

export default async function NotificationsPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/sign-in");

  // Initial batch of notifications (SSR)
  const initialNotifications = await prisma.notification.findMany({
    where: { recipientId: me.id },
    include: {
      trigger: {
        select: {
          id: true,
          name: true,
          username: true,
          avatarUrl: true,
          isVerified: true,
          clerkId: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 21,
  });

  const hasMore = initialNotifications.length > 20;
  const notifications = hasMore
    ? initialNotifications.slice(0, -1)
    : initialNotifications;

  const unreadCount = await prisma.notification.count({
    where: { recipientId: me.id, isRead: false },
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-foreground" />
          <h1 className="font-bold text-lg text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <span className="min-w-[20px] h-5 px-1 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <MarkAllReadButton />
        )}
      </div>

      {/* Notification list */}
      <NotificationList
        initialNotifications={notifications as any}
        hasMore={hasMore}
        nextCursor={
          notifications.length > 0
            ? notifications[notifications.length - 1].id
            : undefined
        }
        currentUserId={me.id}
      />
    </div>
  );
}