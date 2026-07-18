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

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: me.id },
      include: {
        post: {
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
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = bookmarks.length > limit;
    const data = hasMore ? bookmarks.slice(0, -1) : bookmarks;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    const postIds = data.map((b) => b.postId);
    const likedIds = await prisma.like.findMany({
      where: { userId: me.id, postId: { in: postIds } },
      select: { postId: true },
    });
    const likedSet = new Set(likedIds.map((l) => l.postId));

    return NextResponse.json({
      data: data.map((b) => ({
        ...b.post,
        isLiked: likedSet.has(b.postId),
        isBookmarked: true,
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/bookmarks]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}