import { Bell } from "lucide-react";

interface NotificationEmptyStateProps {
  type?: string;
}

const MESSAGES: Record<string, { title: string; description: string }> = {
  ALL: {
    title: "No notifications yet",
    description:
      "When someone likes your post, follows you, or mentions you, it'll show up here.",
  },
  LIKE: {
    title: "No likes yet",
    description: "When someone likes your posts, you'll see it here.",
  },
  COMMENT: {
    title: "No comments yet",
    description: "When someone comments on your posts, you'll see it here.",
  },
  REPLY: {
    title: "No replies yet",
    description: "When someone replies to your comments, you'll see it here.",
  },
  FOLLOW: {
    title: "No new followers",
    description: "When someone follows you, you'll see it here.",
  },
  MENTION: {
    title: "No mentions yet",
    description: "When someone mentions you in a post, you'll see it here.",
  },
};

export function NotificationEmptyState({
  type = "ALL",
}: NotificationEmptyStateProps) {
  const { title, description } = MESSAGES[type] ?? MESSAGES.ALL;

  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <Bell className="w-8 h-8 text-muted-foreground/40" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs">{description}</p>
    </div>
  );
}