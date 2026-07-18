"use client";

import { useState, useCallback, useEffect } from "react";
import { useInView } from "react-intersection-observer";
import Link from "next/link";
import { Users, Loader2, BadgeCheck } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { EmptyState } from "@/components/shared/EmptyState";
import { demoRecommendedUsers } from "@/lib/demo-data";
import type { User } from "@prisma/client";

interface RecommendedUser extends User {
  _count: { recvFollows: number; posts: number };
  isFollowing: boolean;
}

interface RecommendedUsersSectionProps {
  initialUsers: RecommendedUser[];
  currentUserId: string;
}

export function RecommendedUsersSection({
  initialUsers,
  currentUserId,
}: RecommendedUsersSectionProps) {
  const [users, setUsers] = useState<RecommendedUser[]>(
    initialUsers.length > 0 ? initialUsers : (demoRecommendedUsers as RecommendedUser[])
  );
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialUsers.length >= 6
      ? initialUsers[initialUsers.length - 1]?.id ?? null
      : null
  );
  const [hasMore, setHasMore] = useState(initialUsers.length >= 6);
  const [isLoading, setIsLoading] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !nextCursor) return;
    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/trending?type=users&limit=10&cursor=${nextCursor}`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();

      setUsers((prev) => {
        const ids = new Set(prev.map((u) => u.id));
        return [
          ...prev,
          ...json.data.users.filter(
            (u: RecommendedUser) => !ids.has(u.id)
          ),
        ];
      });
      setNextCursor(
        json.data.users[json.data.users.length - 1]?.id ?? null
      );
      setHasMore(json.data.users.length >= 10);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, nextCursor]);

  useEffect(() => {
    if (inView) loadMore();
  }, [inView, loadMore]);

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users className="w-12 h-12" />}
        title="No recommendations yet"
        description="Follow some users to get personalised recommendations."
        className="py-24"
      />
    );
  }

  return (
    <div>
      {/* Grid of user cards */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="font-bold text-base text-foreground">
            Who to follow
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {users.map((user) => (
            <UserExploreCard
              key={user.id}
              user={user}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      </div>

      <div ref={ref} className="py-6 flex justify-center">
        {isLoading && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && users.length > 0 && (
          <p className="text-sm text-muted-foreground">
            No more recommendations
          </p>
        )}
      </div>
    </div>
  );
}

function UserExploreCard({
  user,
  currentUserId,
}: {
  user: RecommendedUser;
  currentUserId: string;
}) {
  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl border border-border bg-card hover:border-border/80 transition-colors">
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <Link href={ROUTES.profile(user.username)} className="shrink-0">
          <UserAvatar user={user} size="lg" showVerified={false} />
        </Link>
        <FollowButtonWrapper
          targetUserId={user.id}
          currentUserId={currentUserId}
          initialIsFollowing={user.isFollowing}
          size="sm"
        />
      </div>

      {/* Info */}
      <div>
        <Link href={ROUTES.profile(user.username)} className="group">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-sm text-foreground group-hover:underline truncate">
              {user.name}
            </span>
            {user.isVerified && (
              <BadgeCheck className="w-3.5 h-3.5 text-primary shrink-0" />
            )}
          </div>
        </Link>
        <p className="text-xs text-muted-foreground truncate">
          @{user.username}
        </p>
        {user.bio && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {user.bio}
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 pt-1 border-t border-border text-xs text-muted-foreground">
        <span>
          <strong className="text-foreground">
            {formatCount(user._count.recvFollows)}
          </strong>{" "}
          followers
        </span>
        <span>
          <strong className="text-foreground">
            {formatCount(user._count.posts)}
          </strong>{" "}
          posts
        </span>
      </div>
    </div>
  );
}