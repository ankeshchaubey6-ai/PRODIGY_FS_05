"use client";

import Link from "next/link";
import { formatDate, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { UserAvatar } from "@/components/shared/UserAvatar";
import {
  Heart,
  MessageCircle,
  UserPlus,
  AtSign,
  Share2,
  Bell,
  Reply,
} from "lucide-react";
import { markNotificationRead } from "@/actions/notification.actions";
import type { NotificationWithDetails } from "@/types";
import type { NotificationType } from "@prisma/client";

interface NotificationItemProps {
  notification: NotificationWithDetails;
  onMarkRead: (id: string) => void;
}

const TYPE_CONFIG: Record<
  NotificationType,
  {
    icon: React.ElementType;
    color: string;
    bg: string;
    getMessage: (name: string) => string;
  }
> = {
  LIKE: {
    icon: Heart,
    color: "text-red-400",
    bg: "bg-red-400/10",
    getMessage: (name) => `${name} liked your post`,
  },
  COMMENT: {
    icon: MessageCircle,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    getMessage: (name) => `${name} commented on your post`,
  },
  REPLY: {
    icon: Reply,
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
    getMessage: (name) => `${name} replied to your comment`,
  },
  FOLLOW: {
    icon: UserPlus,
    color: "text-green-400",
    bg: "bg-green-400/10",
    getMessage: (name) => `${name} started following you`,
  },
  MENTION: {
    icon: AtSign,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    getMessage: (name) => `${name} mentioned you in a post`,
  },
  SHARE: {
    icon: Share2,
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    getMessage: (name) => `${name} shared your post`,
  },
  SYSTEM: {
    icon: Bell,
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    getMessage: () => "System notification",
  },
};

export function NotificationItem({
  notification,
  onMarkRead,
}: NotificationItemProps) {
  const config = TYPE_CONFIG[notification.type];
  const Icon = config.icon;

  const triggerName = notification.trigger?.name ?? "Someone";
  const message = config.getMessage(triggerName);

  const href = getNotificationHref(notification);

  const handleClick = async () => {
    if (!notification.isRead) {
      onMarkRead(notification.id);
      await markNotificationRead(notification.id).catch(() => {});
    }
  };

  const content = (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-4 hover:bg-accent/40 transition-colors cursor-pointer relative",
        !notification.isRead && "bg-primary/5 hover:bg-primary/8"
      )}
      onClick={handleClick}
    >
      {/* Unread indicator */}
      {!notification.isRead && (
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
      )}

      {/* Trigger avatar with type icon overlay */}
      <div className="relative shrink-0">
        {notification.trigger ? (
          <UserAvatar
            user={notification.trigger as any}
            size="md"
            showVerified={false}
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
            <Bell className="w-5 h-5 text-muted-foreground" />
          </div>
        )}

        {/* Type badge */}
        <div
          className={cn(
            "absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-background",
            config.bg
          )}
        >
          <Icon className={cn("w-3 h-3", config.color)} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground leading-snug">
          {notification.trigger && (
            <span className="font-semibold hover:underline">
              {notification.trigger.name}{" "}
            </span>
          )}
          <span className="text-muted-foreground">
            {getActionText(notification.type)}
          </span>
        </p>

        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDate(notification.createdAt)}
        </p>
      </div>

      {/* Post preview thumbnail (if applicable) */}
      {notification.postId && (
        <div className="shrink-0 w-10 h-10 rounded-lg bg-muted border border-border overflow-hidden">
          <div className="w-full h-full flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-muted-foreground/40" />
          </div>
        </div>
      )}
    </div>
  );

  // Wrap in Link if we have a destination
  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getActionText(type: NotificationType): string {
  switch (type) {
    case "LIKE":
      return "liked your post";
    case "COMMENT":
      return "commented on your post";
    case "REPLY":
      return "replied to your comment";
    case "FOLLOW":
      return "started following you";
    case "MENTION":
      return "mentioned you in a post";
    case "SHARE":
      return "shared your post";
    case "SYSTEM":
      return "SMP sent you a notification";
    default:
      return "interacted with you";
  }
}

function getNotificationHref(
  notification: NotificationWithDetails
): string | null {
  switch (notification.type) {
    case "LIKE":
    case "COMMENT":
    case "REPLY":
    case "MENTION":
    case "SHARE":
      if (notification.postId) {
        return ROUTES.post(notification.postId);
      }
      return null;
    case "FOLLOW":
      if (notification.trigger?.username) {
        return ROUTES.profile(notification.trigger.username);
      }
      return null;
    case "SYSTEM":
      return null;
    default:
      return null;
  }
}