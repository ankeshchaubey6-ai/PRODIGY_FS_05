"use client";

import Link from "next/link";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

interface FollowStatsProps {
  username: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  className?: string;
}

export function FollowStats({
  username,
  followersCount,
  followingCount,
  postsCount,
  className,
}: FollowStatsProps) {
  return (
    <div className={`flex items-center gap-5 ${className ?? ""}`}>
      <Link
        href={`${ROUTES.profile(username)}/following`}
        className="group flex items-center gap-1 hover:opacity-80 transition-opacity"
      >
        <span className="font-bold text-sm text-foreground">
          {formatCount(followingCount)}
        </span>
        <span className="text-sm text-muted-foreground">Following</span>
      </Link>
      <Link
        href={`${ROUTES.profile(username)}/followers`}
        className="group flex items-center gap-1 hover:opacity-80 transition-opacity"
      >
        <span className="font-bold text-sm text-foreground">
          {formatCount(followersCount)}
        </span>
        <span className="text-sm text-muted-foreground">Followers</span>
      </Link>
      <div className="flex items-center gap-1">
        <span className="font-bold text-sm text-foreground">
          {formatCount(postsCount)}
        </span>
        <span className="text-sm text-muted-foreground">Posts</span>
      </div>
    </div>
  );
}