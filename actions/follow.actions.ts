"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { revalidatePath } from "next/cache";

/**
 * Toggle follow/unfollow for the current user on a target user.
 * Returns { following: boolean }
 */
export async function toggleFollow(
  targetUserId: string
): Promise<{ following: boolean }> {
  const me = await requireUser();

  if (me.id === targetUserId) {
    throw new Error("You cannot follow yourself");
  }

  // Check target exists
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
  });

  if (!target) {
    throw new Error("User not found");
  }

  const existing = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: me.id,
        followingId: targetUserId,
      },
    },
  });

  if (existing) {
    // Unfollow
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: me.id,
          followingId: targetUserId,
        },
      },
    });

    revalidatePath(`/profile/${target.username}`);
    revalidatePath(`/feed`);

    return { following: false };
  } else {
    // Follow
    await prisma.follow.create({
      data: {
        followerId: me.id,
        followingId: targetUserId,
      },
    });

    // Create follow notification
    await prisma.notification.create({
      data: {
        recipientId: targetUserId,
        triggerId: me.id,
        type: "FOLLOW",
      },
    });

    revalidatePath(`/profile/${target.username}`);
    revalidatePath(`/feed`);

    return { following: true };
  }
}

/**
 * Get the follow status between the current user and a target.
 */
export async function getFollowStatus(
  targetUserId: string
): Promise<{ isFollowing: boolean; isFollowedBy: boolean }> {
  const me = await requireUser();

  const [isFollowing, isFollowedBy] = await Promise.all([
    prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: me.id,
          followingId: targetUserId,
        },
      },
    }),
    prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: targetUserId,
          followingId: me.id,
        },
      },
    }),
  ]);

  return {
    isFollowing: !!isFollowing,
    isFollowedBy: !!isFollowedBy,
  };
}