import { z } from "zod";

export const createPostSchema = z.object({
  content: z
    .string()
    .min(1, "Post content is required")
    .max(2000, "Post cannot exceed 2000 characters"),
  visibility: z.enum(["PUBLIC", "FOLLOWERS", "PRIVATE"]).default("PUBLIC"),
  location: z.string().max(100, "Location too long").optional(),
  mediaUrls: z
    .array(
      z.object({
        url: z.string().url("Invalid media URL"),
        type: z.enum(["IMAGE", "VIDEO"]),
      })
    )
    .max(4, "Maximum 4 media files allowed")
    .optional(),
});

export const editPostSchema = z.object({
  content: z
    .string()
    .min(1, "Post content is required")
    .max(2000, "Post cannot exceed 2000 characters")
    .optional(),
  visibility: z.enum(["PUBLIC", "FOLLOWERS", "PRIVATE"]).optional(),
  location: z.string().max(100).optional(),
});

export type CreatePostSchema = z.infer<typeof createPostSchema>;
export type EditPostSchema = z.infer<typeof editPostSchema>;