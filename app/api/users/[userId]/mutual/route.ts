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
    const limit = parseInt(searchParams.get("limit") ?? "3");

    // People that both me and the target user follow
    const myFollowing = await prisma.follow.findMany({
      where: { followerId: me.id },
      select: { followingId: true },
    });
    const myFollowingIds = myFollowing.map((f) => f.followingId);

    const targetFollowing = await prisma.follow.findMany({
      where: {
        followerId: params.userId,
        followingId: { in: myFollowingIds },
      },
      include: {
        following: true,
      },
      take: limit,
    });

    const mutuals = targetFollowing
      .map((f) => f.following)
      .filter((u) => u.id !== me.id && u.id !== params.userId);

    return NextResponse.json({ data: mutuals });
  } catch (error) {
    console.error("[GET /api/users/:userId/mutuals]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}