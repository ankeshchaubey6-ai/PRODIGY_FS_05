"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/clerk";
import { createPostSchema, editPostSchema } from "@/schemas/post.schema";
import {
  extractHashtags,
  extractMentions,
} from "@/lib/utils";
import { revalidatePath } from "next/cache";
import type { CreatePostInput, EditPostInput } from "@/types";
import type { PostWithDetails } from "@/types";

/**
 * Create a new post.
 */
export async function createPost(input: CreatePostInput): Promise<PostWithDetails> {
  const me = await requireUser();

  const validated = createPostSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message ?? "Invalid input");
  }

  const { content, visibility, location, mediaUrls } = validated.data;

  // Extract hashtags and mentions from content
  const hashtagNames = extractHashtags(content);
  const mentionedUsernames = extractMentions(content);

  // Resolve hashtags (upsert)
  const hashtagIds: string[] = [];
  for (const name of hashtagNames) {
    const hashtag = await prisma.hashtag.upsert({
      where: { name },
      create: { name },
      update: {},
    });
    hashtagIds.push(hashtag.id);
  }

  // Resolve mentioned users
  const mentionedUsers = mentionedUsernames.length
    ? await prisma.user.findMany({
        where: { username: { in: mentionedUsernames } },
        select: { id: true },
      })
    : [];

  // Create post with all relations
  const post = await prisma.post.create({
    data: {
      authorId: me.id,
      content,
      visibility: visibility ?? "PUBLIC",
      location: location ?? null,
      media: mediaUrls?.length
        ? {
            create: mediaUrls.map((m, i) => ({
              url: m.url,
              type: m.type,
              order: i,
            })),
          }
        : undefined,
      hashtags: hashtagIds.length
        ? {
            create: hashtagIds.map((hashtagId) => ({ hashtagId })),
          }
        : undefined,
      mentions: mentionedUsers.length
        ? {
            create: mentionedUsers
              .filter((u) => u.id !== me.id)
              .map((u) => ({ userId: u.id })),
          }
        : undefined,
    },
    include: {
      author: true,
      media: true,
      _count: {
        select: {
          likes: true,
          comments: true,
          bookmarks: true,
        },
      },
    },
  });

  // Create mention notifications
  for (const mentionedUser of mentionedUsers) {
    if (mentionedUser.id !== me.id) {
      await prisma.notification.create({
        data: {
          recipientId: mentionedUser.id,
          triggerId: me.id,
          type: "MENTION",
          postId: post.id,
        },
      });
    }
  }

  revalidatePath("/feed");

  return { ...post, isLiked: false, isBookmarked: false };
}

/**
 * Edit an existing post.
 */
export async function editPost(
  postId: string,
  input: EditPostInput
): Promise<void> {
  const me = await requireUser();

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });

  if (!post) throw new Error("Post not found");
  if (post.authorId !== me.id && me.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  const validated = editPostSchema.safeParse(input);
  if (!validated.success) {
    throw new Error(validated.error.errors[0]?.message ?? "Invalid input");
  }

  await prisma.post.update({
    where: { id: postId },
    data: {
      ...(input.content !== undefined && { content: input.content }),
      ...(input.visibility !== undefined && { visibility: input.visibility }),
      ...(input.location !== undefined && { location: input.location || null }),
    },
  });

  revalidatePath("/feed");
  revalidatePath(`/post/${postId}`);
}

/**
 * Delete a post.
 */
export async function deletePost(postId: string): Promise<void> {
  const me = await requireUser();

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });

  if (!post) throw new Error("Post not found");
  if (post.authorId !== me.id && me.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }

  await prisma.post.delete({ where: { id: postId } });

  revalidatePath("/feed");
}

/**
 * Toggle pin on a post (owner only).
 */
export async function togglePinPost(postId: string): Promise<void> {
  const me = await requireUser();

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true, isPinned: true },
  });

  if (!post) throw new Error("Post not found");
  if (post.authorId !== me.id) throw new Error("Unauthorized");

  // Unpin all other posts first
  if (!post.isPinned) {
    await prisma.post.updateMany({
      where: { authorId: me.id, isPinned: true },
      data: { isPinned: false },
    });
  }

  await prisma.post.update({
    where: { id: postId },
    data: { isPinned: !post.isPinned },
  });

  revalidatePath(`/profile/${me.username}`);
}

/**
 * Get paginated feed posts (from followed users + own posts).
 */
export async function getFeedPosts(cursor?: string, limit = 10) {
  const me = await requireUser();

  const following = await prisma.follow.findMany({
    where: { followerId: me.id },
    select: { followingId: true },
  });

  const authorIds = [me.id, ...following.map((f) => f.followingId)];

  const posts = await prisma.post.findMany({
    where: {
      authorId: { in: authorIds },
      isDraft: false,
      OR: [
        { visibility: "PUBLIC" },
        { visibility: "FOLLOWERS", authorId: { in: authorIds } },
        { authorId: me.id },
      ],
    },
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
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = posts.length > limit;
  const data = hasMore ? posts.slice(0, -1) : posts;
  const nextCursor = hasMore ? data[data.length - 1]?.id : null;

  // Attach like/bookmark status
  const [likedIds, bookmarkedIds] = await Promise.all([
    prisma.like.findMany({
      where: {
        userId: me.id,
        postId: { in: data.map((p) => p.id) },
      },
      select: { postId: true },
    }),
    prisma.bookmark.findMany({
      where: {
        userId: me.id,
        postId: { in: data.map((p) => p.id) },
      },
      select: { postId: true },
    }),
  ]);

  const likedSet = new Set(likedIds.map((l) => l.postId));
  const bookmarkedSet = new Set(bookmarkedIds.map((b) => b.postId));

  return {
    data: data.map((p) => ({
      ...p,
      isLiked: likedSet.has(p.id),
      isBookmarked: bookmarkedSet.has(p.id),
    })),
    nextCursor,
    hasMore,
  };
}

/**
 * Get a single post by ID.
 */
export async function getPostById(postId: string): Promise<PostWithDetails | null> {
  const me = await requireUser();

  const post = await prisma.post.findUnique({
    where: { id: postId },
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
  });

  if (!post) return null;

  const [liked, bookmarked] = await Promise.all([
    prisma.like.findUnique({
      where: { userId_postId: { userId: me.id, postId } },
    }),
    prisma.bookmark.findUnique({
      where: { userId_postId: { userId: me.id, postId } },
    }),
  ]);

  return {
    ...post,
    isLiked: !!liked,
    isBookmarked: !!bookmarked,
  };
}

/**
 * Get posts by a specific user.
 */
export async function getUserPosts(
  userId: string,
  cursor?: string,
  limit = 12
) {
  const me = await requireUser();
  const isOwner = me.id === userId;

  const posts = await prisma.post.findMany({
    where: {
      authorId: userId,
      isDraft: false,
      ...(!isOwner && {
        OR: [
          { visibility: "PUBLIC" },
          {
            visibility: "FOLLOWERS",
            author: {
              sentFollows: { some: { followingId: userId } },
            },
          },
        ],
      }),
    },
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
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });

  const hasMore = posts.length > limit;
  const data = hasMore ? posts.slice(0, -1) : posts;
  const nextCursor = hasMore ? data[data.length - 1]?.id : null;

  const [likedIds, bookmarkedIds] = await Promise.all([
    prisma.like.findMany({
      where: {
        userId: me.id,
        postId: { in: data.map((p) => p.id) },
      },
      select: { postId: true },
    }),
    prisma.bookmark.findMany({
      where: {
        userId: me.id,
        postId: { in: data.map((p) => p.id) },
      },
      select: { postId: true },
    }),
  ]);

  const likedSet = new Set(likedIds.map((l) => l.postId));
  const bookmarkedSet = new Set(bookmarkedIds.map((b) => b.postId));

  return {
    data: data.map((p) => ({
      ...p,
      isLiked: likedSet.has(p.id),
      isBookmarked: bookmarkedSet.has(p.id),
    })),
    nextCursor,
    hasMore,
  };
}