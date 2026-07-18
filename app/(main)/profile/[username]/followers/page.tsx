import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/clerk";
import { FollowersListClient } from "@/features/follows/components/FollowersListClient";

interface FollowersPageProps {
  params: { username: string };
}

export async function generateMetadata({
  params,
}: FollowersPageProps): Promise<Metadata> {
  return { title: `People following @${params.username}` };
}

export default async function FollowersPage({ params }: FollowersPageProps) {
  const [profileUser, me] = await Promise.all([
    prisma.user.findUnique({
      where: { username: params.username },
      select: { id: true, name: true, username: true },
    }),
    getCurrentUser(),
  ]);

  if (!profileUser) notFound();

  // Initial followers
  const followersData = await prisma.follow.findMany({
    where: { followingId: profileUser.id },
    include: {
      follower: {
        include: {
          _count: { select: { recvFollows: true, posts: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 21,
  });

  const hasMore = followersData.length > 20;
  const followers = hasMore ? followersData.slice(0, -1) : followersData;

  // Get which ones the current user follows
  const followingIds = me
    ? (
        await prisma.follow.findMany({
          where: {
            followerId: me.id,
            followingId: { in: followers.map((f) => f.follower.id) },
          },
          select: { followingId: true },
        })
      ).map((f) => f.followingId)
    : [];

  const followingSet = new Set(followingIds);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Link
          href={`/profile/${params.username}`}
          className="p-1.5 rounded-xl hover:bg-accent transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-bold text-base text-foreground">
            {profileUser.name}
          </h1>
          <p className="text-xs text-muted-foreground">
            @{profileUser.username}
          </p>
        </div>
      </div>

      <FollowersListClient
        initialFollowers={followers.map((f) => ({
          ...f.follower,
          isFollowing: followingSet.has(f.follower.id),
        }))}
        hasMore={hasMore}
        nextCursor={followers[followers.length - 1]?.id}
        targetUserId={profileUser.id}
        currentUserId={me?.id ?? ""}
        type="followers"
      />
    </div>
  );
}