"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { UserCardSkeleton } from "@/components/shared/LoadingSkeleton";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { Sparkles, RefreshCw } from "lucide-react";
import type { User } from "@prisma/client";

interface SuggestedUser extends User {
  _count: { recvFollows: number; posts: number };
  isFollowing: boolean;
}

interface SuggestedUsersProps {
  currentUserId: string;
  initialUsers?: SuggestedUser[];
}

export function SuggestedUsers({
  currentUserId,
  initialUsers,
}: SuggestedUsersProps) {
  const [users, setUsers] = useState<SuggestedUser[]>(
    initialUsers ?? []
  );
  const [isLoading, setIsLoading] = useState(!initialUsers);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSuggestions = async (refresh = false) => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await fetch(
        `/api/trending?type=users&limit=5${refresh ? "&refresh=true" : ""}`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setUsers(json.data?.users ?? []);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialUsers) {
      fetchSuggestions();
    }
  }, []);

  const handleFollowToggle = (userId: string, isNowFollowing: boolean) => {
    if (isNowFollowing) {
      // Remove from suggestions once followed
      setTimeout(() => {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
      }, 1000);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm text-foreground">
            Who to follow
          </h3>
        </div>
        <button
          onClick={() => fetchSuggestions(true)}
          disabled={isRefreshing}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          title="Refresh suggestions"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Users */}
      <div className="divide-y divide-border">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <UserCardSkeleton key={i} />
          ))
        ) : users.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-muted-foreground">
              No suggestions right now
            </p>
          </div>
        ) : (
          users.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-3 px-4 py-3 hover:bg-accent/40 transition-colors"
            >
              <Link
                href={ROUTES.profile(user.username)}
                className="shrink-0"
              >
                <UserAvatar user={user} size="sm" showVerified={false} />
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  href={ROUTES.profile(user.username)}
                  className="group"
                >
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {user.name}
                    </span>
                    {user.isVerified && <VerifiedBadge size="sm" />}
                  </div>
                </Link>
                <p className="text-xs text-muted-foreground truncate">
                  {formatCount(user._count.recvFollows)} followers
                </p>
              </div>

              <FollowButtonWrapper
                targetUserId={user.id}
                currentUserId={currentUserId}
                initialIsFollowing={user.isFollowing}
                size="sm"
              />
            </div>
          ))
        )}
      </div>

      {/* Footer link */}
      {users.length > 0 && (
        <div className="px-4 py-3 border-t border-border">
          <Link
            href={ROUTES.explore}
            className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
          >
            Explore more people →
          </Link>
        </div>
      )}
    </div>
  );
}