import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { getCurrentUser } from "@/lib/clerk";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ExploreClient } from "@/features/explore/components/ExploreClient";

export const metadata: Metadata = {
  title: "Explore",
};

export default async function ExplorePage() {
  const me = await getCurrentUser();
  if (!me) redirect("/sign-in");

  // Trending hashtags SSR
  const trendingHashtags = await prisma.hashtag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { posts: { _count: "desc" } },
    take: 10,
  });

  // Trending posts SSR (last 7 days, most liked)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const trendingPostsRaw = await prisma.post.findMany({
    where: {
      isDraft: false,
      visibility: "PUBLIC",
      createdAt: { gte: sevenDaysAgo },
    },
    include: {
      author: true,
      media: { orderBy: { order: "asc" } },
      _count: {
        select: { likes: true, comments: true, bookmarks: true },
      },
    },
    orderBy: { likes: { _count: "desc" } },
    take: 20,
  });

  // Attach like/bookmark status
  const postIds = trendingPostsRaw.map((p) => p.id);
  const [likedIds, bookmarkedIds] = await Promise.all([
    prisma.like
      .findMany({
        where: { userId: me.id, postId: { in: postIds } },
        select: { postId: true },
      })
      .then((r) => r.map((l) => l.postId)),
    prisma.bookmark
      .findMany({
        where: { userId: me.id, postId: { in: postIds } },
        select: { postId: true },
      })
      .then((r) => r.map((b) => b.postId)),
  ]);

  const likedSet = new Set(likedIds);
  const bookmarkedSet = new Set(bookmarkedIds);

  const trendingPosts = trendingPostsRaw.map((p) => ({
    ...p,
    isLiked: likedSet.has(p.id),
    isBookmarked: bookmarkedSet.has(p.id),
  }));

  // Recommended users (not following, most followers)
  const following = await prisma.follow.findMany({
    where: { followerId: me.id },
    select: { followingId: true },
  });
  const followingIds = following.map((f) => f.followingId);

  const recommendedUsersRaw = await prisma.user.findMany({
    where: { id: { notIn: [...followingIds, me.id] } },
    include: {
      _count: { select: { recvFollows: true, posts: true } },
    },
    orderBy: { recvFollows: { _count: "desc" } },
    take: 6,
  });

  const followingForUsers = await prisma.follow.findMany({
    where: {
      followerId: me.id,
      followingId: { in: recommendedUsersRaw.map((u) => u.id) },
    },
    select: { followingId: true },
  });
  const followingUserSet = new Set(
    followingForUsers.map((f) => f.followingId)
  );

  const recommendedUsers = recommendedUsersRaw.map((u) => ({
    ...u,
    isFollowing: followingUserSet.has(u.id),
  }));

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center gap-2">
        <Compass className="w-5 h-5 text-foreground" />
        <h1 className="font-bold text-lg text-foreground">Explore</h1>
      </div>

      <ExploreClient
        initialHashtags={trendingHashtags}
        initialPosts={trendingPosts as any}
        initialUsers={recommendedUsers as any}
        currentUserId={me.id}
      />
    </div>
  );
}