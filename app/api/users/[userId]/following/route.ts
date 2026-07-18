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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") ?? "20");

    const follows = await prisma.follow.findMany({
      where: { followerId: params.userId },
      include: {
        following: {
          include: {
            _count: { select: { recvFollows: true, posts: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = follows.length > limit;
    const data = hasMore ? follows.slice(0, -1) : follows;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    const following = data.map((f) => f.following);

    // Which of these does current user follow?
    const followingIds = (
      await prisma.follow.findMany({
        where: {
          followerId: me.id,
          followingId: { in: following.map((f) => f.id) },
        },
        select: { followingId: true },
      })
    ).map((f) => f.followingId);

    return NextResponse.json({
      data: following,
      followingIds,
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/users/:userId/following]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}