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
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") ?? "10");

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Trending public posts ordered by engagement
    const posts = await prisma.post.findMany({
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
      orderBy: [
        { likes: { _count: "desc" } },
        { comments: { _count: "desc" } },
        { createdAt: "desc" },
      ],
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = posts.length > limit;
    const data = hasMore ? posts.slice(0, -1) : posts;
    const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

    // Attach like/bookmark status
    const postIds = data.map((p) => p.id);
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
    console.error("[GET /api/explore]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}