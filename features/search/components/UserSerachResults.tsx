"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { formatCount, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { useUser } from "@clerk/nextjs";
import type { User } from "@prisma/client";

interface UserSearchResultsProps {
  users: (User & {
    _count: { recvFollows: number; posts: number };
    isFollowing?: boolean;
  })[];
  query: string;
  showHeader?: boolean;
}

export function UserSearchResults({
  users,
  query,
  showHeader = true,
}: UserSearchResultsProps) {
  const { user: clerkUser } = useUser();

  return (
    <div>
      {showHeader && (
        <SectionHeader icon={<Users className="w-4 h-4" />} label="People" />
      )}

      <div className="divide-y divide-border">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-start gap-3 px-4 py-3.5 hover:bg-accent/40 transition-colors"
          >
            <Link
              href={ROUTES.profile(user.username)}
              className="shrink-0"
            >
              <UserAvatar user={user} size="md" showVerified={false} />
            </Link>

            <div className="flex-1 min-w-0">
              <Link href={ROUTES.profile(user.username)} className="group">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-sm text-foreground group-hover:underline truncate">
                    {highlightMatch(user.name, query)}
                  </span>
                  {user.isVerified && <VerifiedBadge size="sm" />}
                </div>
              </Link>
              <p className="text-xs text-muted-foreground truncate">
                @{highlightMatch(user.username, query)}
              </p>
              {user.bio && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {user.bio}
                </p>
              )}
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>
                  {formatCount(user._count.recvFollows)} followers
                </span>
                <span>{formatCount(user._count.posts)} posts</span>
              </div>
            </div>

            {clerkUser && (
              <FollowButtonWrapper
                targetUserId={user.id}
                currentUserId={clerkUser.id}
                initialIsFollowing={user.isFollowing ?? false}
                size="sm"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function highlightMatch(text: string, query: string) {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-primary/20 text-primary rounded-sm px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function SectionHeader({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/30 border-b border-border">
      <span className="text-muted-foreground">{icon}</span>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}