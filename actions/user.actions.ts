"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { updateProfileSchema } from "@/schemas/profile.schema";
import type { UpdateProfileSchema } from "@/schemas/profile.schema";
import type { User } from "@prisma/client";

/**
 * Get a user by username (for public profile pages).
 */
export async function getUserByUsername(username: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { username },
  });
}

/**
 * Get current user's full profile with counts.
 */
export async function getCurrentUserProfile() {
  const me = await requireUser();

  return prisma.user.findUnique({
    where: { id: me.id },
    include: {
      _count: {
        select: {
          posts: true,
          sentFollows: true,
          recvFollows: true,
        },
      },
    },
  });
}

/**
 * Update the current user's profile.
 */
export async function updateProfile(input: UpdateProfileSchema) {
  const me = await requireUser();

  const validated = updateProfileSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message ?? "Invalid input");
  }

  const data = validated.data;

  // Check username uniqueness if changing it
  if (data.username && data.username !== me.username) {
    const existing = await prisma.user.findUnique({
      where: { username: data.username },
    });
    if (existing) {
      throw new Error("Username is already taken");
    }
  }

  const updated = await prisma.user.update({
    where: { id: me.id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.username !== undefined && { username: data.username }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.website !== undefined && { website: data.website || null }),
      ...(data.location !== undefined && { location: data.location || null }),
      ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl || null }),
      ...(data.coverUrl !== undefined && { coverUrl: data.coverUrl || null }),
    },
  });

  return updated;
}

/**
 * Get suggested users to follow (users not currently followed by the viewer).
 */
export async function getSuggestedUsers(limit = 5) {
  const me = await requireUser();

  const following = await prisma.follow.findMany({
    where: { followerId: me.id },
    select: { followingId: true },
  });

  const followingIds = following.map((f) => f.followingId);

  return prisma.user.findMany({
    where: {
      id: {
        notIn: [...followingIds, me.id],
      },
    },
    include: {
      _count: {
        select: {
          recvFollows: true,
          posts: true,
        },
      },
    },
    orderBy: {
      recvFollows: {
        _count: "desc",
      },
    },
    take: limit,
  });
}

/**
 * Get a user's followers list.
 */
export async function getUserFollowers(userId: string, cursor?: string, limit = 10) {
  await requireUser();

  const followers = await prisma.follow.findMany({
    where: { followingId: userId },
    include: {
      follower: {
        include: {
          _count: {
            select: { recvFollows: true, posts: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = followers.length > limit;
  const data = hasMore ? followers.slice(0, -1) : followers;
  const nextCursor = hasMore ? data[data.length - 1]?.id : null;

  return {
    data: data.map((f) => f.follower),
    nextCursor,
    hasMore,
  };
}

/**
 * Get a user's following list.
 */
export async function getUserFollowing(userId: string, cursor?: string, limit = 10) {
  await requireUser();

  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    include: {
      following: {
        include: {
          _count: {
            select: { recvFollows: true, posts: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = following.length > limit;
  const data = hasMore ? following.slice(0, -1) : following;
  const nextCursor = hasMore ? data[data.length - 1]?.id : null;

  return {
    data: data.map((f) => f.following),
    nextCursor,
    hasMore,
  };
}

/**
 * Check if the current user is following a given user.
 */
export async function getIsFollowing(targetUserId: string): Promise<boolean> {
  const me = await requireUser();

  const follow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: me.id,
        followingId: targetUserId,
      },
    },
  });

  return !!follow;
}