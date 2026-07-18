import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { commentId: string } }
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
    const limit = parseInt(searchParams.get("limit") ?? "20");

    const replies = await prisma.reply.findMany({
      where: { commentId: params.commentId },
      include: {
        author: true,
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: "asc" },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = replies.length > limit;
    const data = hasMore ? replies.slice(0, -1) : replies;
    const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

    const likedIds = await prisma.like.findMany({
      where: {
        userId: me.id,
        replyId: { in: data.map((r) => r.id) },
      },
      select: { replyId: true },
    });
    const likedSet = new Set(likedIds.map((l) => l.replyId));

    return NextResponse.json({
      data: data.map((r) => ({
        ...r,
        isLiked: likedSet.has(r.id),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/comments/:commentId/replies]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { commentId: string } }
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

    const comment = await prisma.comment.findUnique({
      where: { id: params.commentId },
      select: { authorId: true, postId: true },
    });

    if (!comment) {
      return NextResponse.json(
        { error: "Comment not found" },
        { status: 404 }
      );
    }

    const reply = await prisma.reply.create({
      data: {
        commentId: params.commentId,
        authorId: me.id,
        content: content.trim(),
      },
      include: {
        author: true,
        _count: { select: { likes: true } },
      },
    });

    // Notify comment author
    if (comment.authorId !== me.id) {
      await prisma.notification.create({
        data: {
          recipientId: comment.authorId,
          triggerId: me.id,
          type: "REPLY",
          postId: comment.postId,
          commentId: params.commentId,
        },
      });
    }

    return NextResponse.json(
      { data: { ...reply, isLiked: false } },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/comments/:commentId/replies]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}