import { NotificationsSkeleton } from "@/features/notifications/components/NotificationsSkeleton";

export default function NotificationsLoading() {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3">
        <div className="h-6 w-28 bg-muted animate-pulse rounded-lg" />
      </div>
      <NotificationsSkeleton count={10} />
    </div>
  );
}