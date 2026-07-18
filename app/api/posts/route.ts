import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { PAGINATION } from "@/lib/constants";

export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const me = await prisma.user.findUnique({ where: { clerkId } });
    if (!me) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(
      searchParams.get("limit") ?? String(PAGINATION.feedPageSize)
    );
    const authorId = searchParams.get("authorId");

    // Build where clause
    const following = await prisma.follow.findMany({
      where: { followerId: me.id },
      select: { followingId: true },
    });
    const authorIds = [me.id, ...following.map((f) => f.followingId)];

    const whereClause = authorId
      ? { authorId, isDraft: false }
      : {
          authorId: { in: authorIds },
          isDraft: false,
          OR: [
            { visibility: "PUBLIC" as const },
            {
              visibility: "FOLLOWERS" as const,
              authorId: { in: authorIds },
            },
            { authorId: me.id },
          ],
        };

    const posts = await prisma.post.findMany({
      where: whereClause,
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
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = posts.length > limit;
    const data = hasMore ? posts.slice(0, -1) : posts;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    // Attach like/bookmark status
    const [likedIds, bookmarkedIds] = await Promise.all([
      prisma.like.findMany({
        where: { userId: me.id, postId: { in: data.map((p) => p.id) } },
        select: { postId: true },
      }),
      prisma.bookmark.findMany({
        where: { userId: me.id, postId: { in: data.map((p) => p.id) } },
        select: { postId: true },
      }),
    ]);

    const likedSet = new Set(likedIds.map((l) => l.postId));
    const bookmarkedSet = new Set(bookmarkedIds.map((b) => b.postId));

    return NextResponse.json({
      data: data.map((p) => ({
        ...p,
        isLiked: likedSet.has(p.id),
        isBookmarked: bookmarkedSet.has(p.id),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/posts]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}