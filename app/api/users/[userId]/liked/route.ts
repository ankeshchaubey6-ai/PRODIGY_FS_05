import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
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
    const limit = parseInt(searchParams.get("limit") ?? "10");

    const likes = await prisma.like.findMany({
      where: {
        userId: params.userId,
        postId: { not: null },
      },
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

    const hasMore = likes.length > limit;
    const data = hasMore ? likes.slice(0, -1) : likes;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    const validPosts = data.filter((l) => l.post !== null);
    const postIds = validPosts.map((l) => l.postId!);

    const bookmarkedIds = await prisma.bookmark.findMany({
      where: { userId: me.id, postId: { in: postIds } },
      select: { postId: true },
    });
    const bookmarkedSet = new Set(bookmarkedIds.map((b) => b.postId));

    return NextResponse.json({
      data: validPosts.map((l) => ({
        ...l.post!,
        isLiked: true,
        isBookmarked: bookmarkedSet.has(l.postId),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/users/:userId/liked]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}