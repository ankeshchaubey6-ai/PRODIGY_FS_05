import { z } from "zod";

export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(500, "Comment cannot exceed 500 characters"),
  postId: z.string().cuid("Invalid post ID"),
});

export const createReplySchema = z.object({
  content: z
    .string()
    .min(1, "Reply cannot be empty")
    .max(500, "Reply cannot exceed 500 characters"),
  commentId: z.string().cuid("Invalid comment ID"),
});

export type CreateCommentSchema = z.infer<typeof createCommentSchema>;
export type CreateReplySchema = z.infer<typeof createReplySchema>;