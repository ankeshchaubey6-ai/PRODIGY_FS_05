"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { revalidatePath } from "next/cache";

interface ToggleBookmarkResult {
  bookmarked: boolean;
  count: number;
}

export async function toggleBookmark(
  postId: string
): Promise<ToggleBookmarkResult> {
  const me = await requireUser();

  const existing = await prisma.bookmark.findUnique({
    where: {
      userId_postId: { userId: me.id, postId },
    },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    const count = await prisma.bookmark.count({ where: { postId } });
    revalidatePath("/bookmarks");
    return { bookmarked: false, count };
  } else {
    await prisma.bookmark.create({
      data: { userId: me.id, postId },
    });
    const count = await prisma.bookmark.count({ where: { postId } });
    revalidatePath("/bookmarks");
    return { bookmarked: true, count };
  }
}

export async function getBookmarkedPosts(cursor?: string, limit = 10) {
  const me = await requireUser();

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

  return {
    data: data.map((b) => ({
      ...b.post,
      isLiked: likedSet.has(b.postId),
      isBookmarked: true,
    })),
    nextCursor,
    hasMore,
  };
}