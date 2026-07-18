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

    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") ?? "12");

    const media = await prisma.media.findMany({
      where: {
        post: {
          authorId: params.userId,
          isDraft: false,
          visibility: "PUBLIC",
        },
      },
      include: {
        post: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = media.length > limit;
    const data = hasMore ? media.slice(0, -1) : media;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    return NextResponse.json({
      data: data.map((m) => ({
        id: m.id,
        url: m.url,
        type: m.type,
        postId: m.post.id,
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("[GET /api/users/:userId/media]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}