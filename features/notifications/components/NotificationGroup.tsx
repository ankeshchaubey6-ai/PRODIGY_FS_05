import type { NotificationWithDetails } from "@/types";
import { NotificationItem } from "@/features/notifications/components/NotificationItem";

interface NotificationGroupProps {
  label: string;
  notifications: NotificationWithDetails[];
  onMarkRead: (id: string) => void;
}

export function NotificationGroup({
  label,
  notifications,
  onMarkRead,
}: NotificationGroupProps) {
  return (
    <div>
      {/* Group header */}
      <div className="px-4 py-2 bg-muted/30 border-b border-border">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {label}
        </p>
      </div>

      {/* Group items */}
      <div className="divide-y divide-border">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onMarkRead={onMarkRead}
          />
        ))}
      </div>
    </div>
  );
}