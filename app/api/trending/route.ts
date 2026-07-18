import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const me = await prisma.user.findUnique({ where: { clerkId } });
    if (!me) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") ?? "all";
    const limit = parseInt(searchParams.get("limit") ?? "10");

    // Trending = most activity in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [hashtags, posts, users] = await Promise.all([
      // Trending hashtags (by post count in last 7 days)
      type === "all" || type === "hashtags"
        ? prisma.hashtag.findMany({
            include: {
              _count: { select: { posts: true } },
            },
            orderBy: { posts: { _count: "desc" } },
            take: limit,
          })
        : Promise.resolve([]),

      // Trending posts (most liked in last 7 days)
      type === "all" || type === "posts"
        ? prisma.post.findMany({
            where: {
              isDraft: false,
              visibility: "PUBLIC",
              createdAt: { gte: sevenDaysAgo },
            },
            include: {
              author: true,
              media: { orderBy: { order: "asc" } },
              _count: {
                select: {
                  likes: true,
                  comments: true,
                  bookmarks: true,
                },
              },
            },
            orderBy: { likes: { _count: "desc" } },
            take: limit,
          })
        : Promise.resolve([]),

      // Recommended users (most followers, not already following)
      type === "all" || type === "users"
        ? (async () => {
            const following = await prisma.follow.findMany({
              where: { followerId: me.id },
              select: { followingId: true },
            });
            const followingIds = following.map((f) => f.followingId);

            return prisma.user.findMany({
              where: {
                id: { notIn: [...followingIds, me.id] },
              },
              include: {
                _count: {
                  select: { recvFollows: true, posts: true },
                },
              },
              orderBy: { recvFollows: { _count: "desc" } },
              take: limit,
            });
          })()
        : Promise.resolve([]),
    ]);

    // Attach like/bookmark status to trending posts
    const postIds = posts.map((p) => p.id);
    const [likedIds, bookmarkedIds] =
      postIds.length > 0
        ? await Promise.all([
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
          ])
        : [[], []];

    const likedSet = new Set(likedIds);
    const bookmarkedSet = new Set(bookmarkedIds);

    // Attach isFollowing to users
    const followingForUsers =
      users.length > 0
        ? (
            await prisma.follow.findMany({
              where: {
                followerId: me.id,
                followingId: { in: users.map((u) => u.id) },
              },
              select: { followingId: true },
            })
          ).map((f) => f.followingId)
        : [];
    const followingUserSet = new Set(followingForUsers);

    return NextResponse.json({
      data: {
        hashtags,
        posts: posts.map((p) => ({
          ...p,
          isLiked: likedSet.has(p.id),
          isBookmarked: bookmarkedSet.has(p.id),
        })),
        users: users.map((u) => ({
          ...u,
          isFollowing: followingUserSet.has(u.id),
        })),
      },
    });
  } catch (error) {
    console.error("[GET /api/trending]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}