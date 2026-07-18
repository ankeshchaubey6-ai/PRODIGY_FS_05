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

    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      include: {
        _count: {
          select: {
            posts: { where: { isDraft: false } },
            sentFollows: true,
            recvFollows: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if viewer follows this user
    let isFollowing = false;
    if (me) {
      const follow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: me.id,
            followingId: user.id,
          },
        },
      });
      isFollowing = !!follow;
    }

    return NextResponse.json({ data: { ...user, isFollowing } });
  } catch (error) {
    console.error("[GET /api/users/:userId]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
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

    // Only owner or admin can update
    if (me.id !== params.userId && me.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { name, username, bio, website, location, avatarUrl, coverUrl } = body;

    // Check username uniqueness
    if (username) {
      const existing = await prisma.user.findUnique({ where: { username } });
      if (existing && existing.id !== params.userId) {
        return NextResponse.json(
          { error: "Username is already taken" },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: params.userId },
      data: {
        ...(name !== undefined && { name }),
        ...(username !== undefined && { username }),
        ...(bio !== undefined && { bio }),
        ...(website !== undefined && { website: website || null }),
        ...(location !== undefined && { location: location || null }),
        ...(avatarUrl !== undefined && { avatarUrl: avatarUrl || null }),
        ...(coverUrl !== undefined && { coverUrl: coverUrl || null }),
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PATCH /api/users/:userId]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}