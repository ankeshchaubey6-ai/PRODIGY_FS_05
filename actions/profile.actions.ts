"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { updateProfileSchema, type UpdateProfileSchema } from "@/schemas/profile.schema";
import { revalidatePath } from "next/cache";
import type { User } from "@prisma/client";

export async function updateProfile(
  input: UpdateProfileSchema
): Promise<User> {
  const me = await requireUser();

  const validated = updateProfileSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(
      validated.error.errors[0]?.message ?? "Invalid input"
    );
  }

  const data = validated.data;

  // Check username uniqueness
  if (data.username && data.username !== me.username) {
    const existing = await prisma.user.findUnique({
      where: { username: data.username },
    });
    if (existing) throw new Error("Username is already taken");
  }

  const updated = await prisma.user.update({
    where: { id: me.id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.username !== undefined && { username: data.username }),
      ...(data.bio !== undefined && { bio: data.bio || null }),
      ...(data.website !== undefined && {
        website: data.website || null,
      }),
      ...(data.location !== undefined && {
        location: data.location || null,
      }),
      ...(data.avatarUrl !== undefined && {
        avatarUrl: data.avatarUrl || null,
      }),
      ...(data.coverUrl !== undefined && {
        coverUrl: data.coverUrl || null,
      }),
    },
  });

  revalidatePath(`/profile/${updated.username}`);
  if (data.username && data.username !== me.username) {
    revalidatePath(`/profile/${me.username}`);
  }

  return updated;
}

export async function getLikedPosts(
  userId: string,
  cursor?: string,
  limit = 10
) {
  const me = await requireUser();

  const likes = await prisma.like.findMany({
    where: {
      userId,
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

  return {
    data: validPosts.map((l) => ({
      ...l.post!,
      isLiked: true,
      isBookmarked: bookmarkedSet.has(l.postId),
    })),
    nextCursor,
    hasMore,
  };
}