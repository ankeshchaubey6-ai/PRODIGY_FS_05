import { z } from "zod";

export const searchSchema = z.object({
  q: z
    .string()
    .min(1, "Search query is required")
    .max(100, "Search query too long"),
  type: z.enum(["users", "posts", "hashtags", "all"]).default("all"),
});

export type SearchSchema = z.infer<typeof searchSchema>;