"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import {
  createCommentSchema,
  createReplySchema,
} from "@/schemas/comment.schema";
import type {
  CreateCommentSchema,
  CreateReplySchema,
} from "@/schemas/comment.schema";
import type { CommentWithDetails, ReplyWithDetails } from "@/types";
import { revalidatePath } from "next/cache";

// ─── Comments ──────────────────────────────────────────────────────────────────

export async function createComment(
  input: CreateCommentSchema
): Promise<CommentWithDetails> {
  const me = await requireUser();

  const validated = createCommentSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message ?? "Invalid input");
  }

  const { postId, content } = validated.data;

  // Verify post exists
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });
  if (!post) throw new Error("Post not found");

  const comment = await prisma.comment.create({
    data: {
      postId,
      authorId: me.id,
      content,
    },
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true },
      },
    },
  });

  // Notify post author (if not self-commenting)
  if (post.authorId !== me.id) {
    await prisma.notification.create({
      data: {
        recipientId: post.authorId,
        triggerId: me.id,
        type: "COMMENT",
        postId,
        commentId: comment.id,
      },
    });
  }

  revalidatePath(`/post/${postId}`);

  return { ...comment, isLiked: false };
}

export async function deleteComment(commentId: string): Promise<void> {
  const me = await requireUser();

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { authorId: true, postId: true },
  });

  if (!comment) throw new Error("Comment not found");
  if (comment.authorId !== me.id && me.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  await prisma.comment.delete({ where: { id: commentId } });

  revalidatePath(`/post/${comment.postId}`);
}

export async function getComments(
  postId: string,
  cursor?: string,
  limit = 10
): Promise<{
  data: CommentWithDetails[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const me = await requireUser();

  const comments = await prisma.comment.findMany({
    where: { postId },
    include: {
      author: true,
      _count: {
        select: { likes: true, replies: true },
      },
    },
    orderBy: { createdAt: "asc" },
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = comments.length > limit;
  const data = hasMore ? comments.slice(0, -1) : comments;
  const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

  // Attach like status
  const likedIds = await prisma.like.findMany({
    where: {
      userId: me.id,
      commentId: { in: data.map((c) => c.id) },
    },
    select: { commentId: true },
  });
  const likedSet = new Set(likedIds.map((l) => l.commentId));

  return {
    data: data.map((c) => ({
      ...c,
      isLiked: likedSet.has(c.id),
    })),
    nextCursor,
    hasMore,
  };
}

// ─── Replies ───────────────────────────────────────────────────────────────────

export async function createReply(
  input: CreateReplySchema
): Promise<ReplyWithDetails> {
  const me = await requireUser();

  const validated = createReplySchema.safeParse(input);
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message ?? "Invalid input");
  }

  const { commentId, content } = validated.data;

  // Verify comment exists
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { authorId: true, postId: true },
  });
  if (!comment) throw new Error("Comment not found");

  const reply = await prisma.reply.create({
    data: {
      commentId,
      authorId: me.id,
      content,
    },
    include: {
      author: true,
      _count: {
        select: { likes: true },
      },
    },
  });

  // Notify comment author (if not self-replying)
  if (comment.authorId !== me.id) {
    await prisma.notification.create({
      data: {
        recipientId: comment.authorId,
        triggerId: me.id,
        type: "REPLY",
        postId: comment.postId,
        commentId,
      },
    });
  }

  revalidatePath(`/post/${comment.postId}`);

  return { ...reply, isLiked: false };
}

export async function deleteReply(replyId: string): Promise<void> {
  const me = await requireUser();

  const reply = await prisma.reply.findUnique({
    where: { id: replyId },
    select: {
      authorId: true,
      comment: { select: { postId: true } },
    },
  });

  if (!reply) throw new Error("Reply not found");
  if (reply.authorId !== me.id && me.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  await prisma.reply.delete({ where: { id: replyId } });

  revalidatePath(`/post/${reply.comment.postId}`);
}

export async function getReplies(
  commentId: string,
  cursor?: string,
  limit = 20
): Promise<{
  data: ReplyWithDetails[];
  nextCursor: string | null;
  hasMore: boolean;
}> {
  const me = await requireUser();

  const replies = await prisma.reply.findMany({
    where: { commentId },
    include: {
      author: true,
      _count: {
        select: { likes: true },
      },
    },
    orderBy: { createdAt: "asc" },
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = replies.length > limit;
  const data = hasMore ? replies.slice(0, -1) : replies;
  const nextCursor = hasMore ? data[data.length - 1]?.id ?? null : null;

  // Attach like status
  const likedIds = await prisma.like.findMany({
    where: {
      userId: me.id,
      replyId: { in: data.map((r) => r.id) },
    },
    select: { replyId: true },
  });
  const likedSet = new Set(likedIds.map((l) => l.replyId));

  return {
    data: data.map((r) => ({
      ...r,
      isLiked: likedSet.has(r.id),
    })),
    nextCursor,
    hasMore,
  };
}