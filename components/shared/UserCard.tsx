"use client";

import Link from "next/link";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";

interface UserCardProps {
  user: User & {
    _count?: {
      recvFollows?: number;
      posts?: number;
    };
    isFollowing?: boolean;
  };
  onFollow?: (userId: string) => void;
  isFollowLoading?: boolean;
  showFollowButton?: boolean;
  currentUserId?: string;
}

export function UserCard({
  user,
  onFollow,
  isFollowLoading,
  showFollowButton = true,
  currentUserId,
}: UserCardProps) {
  const isOwnProfile = currentUserId === user.id;

  return (
    <div className="flex items-center gap-3 py-2 px-1">
      <Link href={ROUTES.profile(user.username)} className="shrink-0">
        <UserAvatar user={user} size="md" showVerified />
      </Link>

      <div className="flex-1 min-w-0">
        <Link
          href={ROUTES.profile(user.username)}
          className="group flex items-center gap-1"
        >
          <p className="text-sm font-semibold text-foreground truncate group-hover:underline">
            {user.name}
          </p>
          {user.isVerified && (
            <span className="text-primary shrink-0">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          )}
        </Link>
        <p className="text-xs text-muted-foreground truncate">
          @{user.username}
          {user._count?.recvFollows !== undefined && (
            <span className="ml-1.5">
              · {formatCount(user._count.recvFollows)} followers
            </span>
          )}
        </p>
      </div>

      {showFollowButton && !isOwnProfile && (
        <Button
          size="sm"
          variant={user.isFollowing ? "outline" : "default"}
          onClick={() => onFollow?.(user.id)}
          disabled={isFollowLoading}
          className="shrink-0 h-8 text-xs px-3 rounded-lg"
        >
          {user.isFollowing ? "Following" : "Follow"}
        </Button>
      )}
    </div>
  );
}