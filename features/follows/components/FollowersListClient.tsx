"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import { UserCardSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { Users, Loader2 } from "lucide-react";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";

interface FollowerUser extends User {
  _count: { recvFollows: number; posts: number };
  isFollowing: boolean;
}

interface FollowersListClientProps {
  initialFollowers: FollowerUser[];
  hasMore: boolean;
  nextCursor?: string;
  targetUserId: string;
  currentUserId: string;
  type: "followers" | "following";
}

export function FollowersListClient({
  initialFollowers,
  hasMore: initialHasMore,
  nextCursor: initialCursor,
  targetUserId,
  currentUserId,
  type,
}: FollowersListClientProps) {
  const [users, setUsers] = useState<FollowerUser[]>(initialFollowers);
  const [nextCursor, setNextCursor] = useState<string | undefined>(
    initialCursor
  );
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !nextCursor) return;
    setIsLoading(true);

    try {
      const endpoint =
        type === "followers"
          ? `/api/users/${targetUserId}/followers`
          : `/api/users/${targetUserId}/following`;

      const res = await fetch(`${endpoint}?cursor=${nextCursor}&limit=20`);
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();

      setUsers((prev) => {
        const existingIds = new Set(prev.map((u) => u.id));
        return [
          ...prev,
          ...json.data
            .filter((u: FollowerUser) => !existingIds.has(u.id))
            .map((u: FollowerUser) => ({
              ...u,
              isFollowing: json.followingIds?.includes(u.id) ?? false,
            })),
        ];
      });
      setNextCursor(json.nextCursor);
      setHasMore(json.hasMore);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, nextCursor, targetUserId, type]);

  useEffect(() => {
    if (inView) loadMore();
  }, [inView, loadMore]);

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users className="w-12 h-12" />}
        title={type === "followers" ? "No followers yet" : "Not following anyone"}
        description={
          type === "followers"
            ? "When people follow this account, they'll appear here."
            : "When this account follows people, they'll appear here."
        }
        className="py-20"
      />
    );
  }

  return (
    <div>
      <div className="divide-y divide-border">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-3 px-4 py-3 hover:bg-accent/50 transition-colors"
          >
            <Link href={ROUTES.profile(user.username)} className="shrink-0">
              <UserAvatar user={user} size="md" showVerified />
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={ROUTES.profile(user.username)}
                className="group"
              >
                <p className="text-sm font-semibold text-foreground truncate group-hover:underline">
                  {user.name}
                </p>
              </Link>
              <p className="text-xs text-muted-foreground truncate">
                @{user.username}
                {user._count.recvFollows > 0 && (
                  <span className="ml-1.5">
                    · {formatCount(user._count.recvFollows)} followers
                  </span>
                )}
              </p>
              {user.bio && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {user.bio}
                </p>
              )}
            </div>

            <FollowButtonWrapper
              targetUserId={user.id}
              currentUserId={currentUserId}
              initialIsFollowing={user.isFollowing}
              size="sm"
            />
          </div>
        ))}
      </div>

      <div ref={ref} className="py-6 flex justify-center">
        {isLoading && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && users.length > 0 && (
          <p className="text-sm text-muted-foreground">All users loaded</p>
        )}
      </div>
    </div>
  );
}