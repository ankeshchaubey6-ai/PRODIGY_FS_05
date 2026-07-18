"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";

interface ToggleLikeInput {
  postId?: string;
  commentId?: string;
  replyId?: string;
}

interface ToggleLikeResult {
  liked: boolean;
  count: number;
}

export async function toggleLike(
  input: ToggleLikeInput
): Promise<ToggleLikeResult> {
  const me = await requireUser();
  const { postId, commentId, replyId } = input;

  if (!postId && !commentId && !replyId) {
    throw new Error("Must provide postId, commentId, or replyId");
  }

  const whereClause = postId
    ? { userId_postId: { userId: me.id, postId } }
    : commentId
    ? { userId_commentId: { userId: me.id, commentId } }
    : { userId_replyId: { userId: me.id, replyId: replyId! } };

  const existing = await prisma.like.findUnique({ where: whereClause as any });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });

    const count = postId
      ? await prisma.like.count({ where: { postId } })
      : commentId
      ? await prisma.like.count({ where: { commentId } })
      : await prisma.like.count({ where: { replyId } });

    return { liked: false, count };
  } else {
    await prisma.like.create({
      data: {
        userId: me.id,
        ...(postId && { postId }),
        ...(commentId && { commentId }),
        ...(replyId && { replyId }),
      },
    });

    // Create notification for post likes only
    if (postId) {
      const post = await prisma.post.findUnique({
        where: { id: postId },
        select: { authorId: true },
      });
      if (post && post.authorId !== me.id) {
        await prisma.notification.create({
          data: {
            recipientId: post.authorId,
            triggerId: me.id,
            type: "LIKE",
            postId,
          },
        });
      }
    }

    const count = postId
      ? await prisma.like.count({ where: { postId } })
      : commentId
      ? await prisma.like.count({ where: { commentId } })
      : await prisma.like.count({ where: { replyId } });

    return { liked: true, count };
  }
}