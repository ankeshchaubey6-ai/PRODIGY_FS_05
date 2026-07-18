"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  MapPin,
  Link as LinkIcon,
  Edit,
  UserMinus,
  UserPlus,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { FollowButtonWrapper } from "@/features/follows/components/FollowButtonWrapper";
import { EditProfileDialog } from "@/features/profile/components/EditProfileDialog";
import { formatCount, formatFullDate, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { User } from "@prisma/client";

interface ProfileHeaderProps {
  user: User & {
    _count: {
      posts: number;
      sentFollows: number;
      recvFollows: number;
    };
  };
  isOwnProfile: boolean;
  isFollowing: boolean;
  isFollowedBy: boolean;
  currentUserId?: string;
}

export function ProfileHeader({
  user,
  isOwnProfile,
  isFollowing,
  isFollowedBy,
  currentUserId,
}: ProfileHeaderProps) {
  const [editOpen, setEditOpen] = useState(false);

  return (
    <>
      <div className="relative">
        {/* Cover image */}
        <div className="relative h-40 sm:h-52 bg-gradient-to-br from-brand-500/30 via-purple-600/20 to-background overflow-hidden">
          {user.coverUrl ? (
            <Image
              src={user.coverUrl}
              alt="Cover"
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/30 via-purple-600/20 to-transparent" />
          )}
        </div>

        {/* Avatar + action row */}
        <div className="px-4 pb-4">
          <div className="flex items-end justify-between -mt-10 sm:-mt-14 mb-3">
            {/* Avatar */}
            <div className="relative">
              <div className="ring-4 ring-background rounded-full">
                <UserAvatar
                  user={user}
                  size="xl"
                  className="w-20 h-20 sm:w-28 sm:h-28 text-2xl"
                  showVerified={false}
                />
              </div>
              {user.isVerified && (
                <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5">
                  <BadgeCheck className="w-5 h-5 sm:w-6 sm:h-6 text-primary fill-primary/20" />
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pb-1">
              {isOwnProfile ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditOpen(true)}
                  className="rounded-xl border-border hover:bg-accent font-medium"
                >
                  <Edit className="w-3.5 h-3.5 mr-1.5" />
                  Edit profile
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  {isFollowedBy && (
                    <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-lg border border-border">
                      Follows you
                    </span>
                  )}
                  {currentUserId && (
                    <FollowButtonWrapper
                      targetUserId={user.id}
                      currentUserId={currentUserId}
                      initialIsFollowing={isFollowing}
                      size="default"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* User info */}
          <div className="space-y-2">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">
                  {user.name}
                </h1>
                {user.isVerified && (
                  <BadgeCheck className="w-5 h-5 text-primary shrink-0" />
                )}
                {user.role === "ADMIN" && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-muted-foreground text-sm">
                @{user.username}
              </p>
            </div>

            {user.bio && (
              <p className="text-foreground text-sm leading-relaxed max-w-lg">
                {user.bio}
              </p>
            )}

            {/* Meta info */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {user.location}
                </span>
              )}
              {user.website && (
                <a
                  href={
                    user.website.startsWith("http")
                      ? user.website
                      : `https://${user.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                  {user.website.replace(/^https?:\/\//, "")}
                </a>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                Joined {formatFullDate(user.createdAt)}
              </span>
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-5 pt-1">
              <Link
                href={ROUTES.profile(user.username) + "/following"}
                className="group flex items-center gap-1 hover:underline"
              >
                <span className="font-bold text-foreground text-sm">
                  {formatCount(user._count.sentFollows)}
                </span>
                <span className="text-muted-foreground text-sm group-hover:text-foreground transition-colors">
                  Following
                </span>
              </Link>
              <Link
                href={ROUTES.profile(user.username) + "/followers"}
                className="group flex items-center gap-1 hover:underline"
              >
                <span className="font-bold text-foreground text-sm">
                  {formatCount(user._count.recvFollows)}
                </span>
                <span className="text-muted-foreground text-sm group-hover:text-foreground transition-colors">
                  Followers
                </span>
              </Link>
              <div className="flex items-center gap-1">
                <span className="font-bold text-foreground text-sm">
                  {formatCount(user._count.posts)}
                </span>
                <span className="text-muted-foreground text-sm">Posts</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditProfileDialog
        user={user}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
}