import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { postId: string } }
) {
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

    const comments = await prisma.comment.findMany({
      where: { postId: params.postId },
      include: {
        author: true,
        _count: {
          select: { likes: true, replies: true },
        },
      },
      orderBy: { createdAt: "asc" },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = comments.length > limit;
    const data = hasMore ? comments.slice(0, -1) : comments;
    const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

    const likedIds = await prisma.like.findMany({
      where: {
        userId: me.id,
        commentId: { in: data.map((c) => c.id) },
      },
      select: { commentId: true },
    });
    const likedSet = new Set(likedIds.map((l) => l.commentId));

    return NextResponse.json({
      data: data.map((c) => ({
        ...c,
        isLiked: likedSet.has(c.id),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/posts/:postId/comments]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const me = await prisma.user.findUnique({ where: { clerkId } });
    if (!me) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id: params.postId },
      select: { authorId: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId: params.postId,
        authorId: me.id,
        content: content.trim(),
      },
      include: {
        author: true,
        _count: { select: { likes: true, replies: true } },
      },
    });

    // Notify post author
    if (post.authorId !== me.id) {
      await prisma.notification.create({
        data: {
          recipientId: post.authorId,
          triggerId: me.id,
          type: "COMMENT",
          postId: params.postId,
          commentId: comment.id,
        },
      });
    }

    return NextResponse.json(
      { data: { ...comment, isLiked: false } },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/posts/:postId/comments]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}