"use client";

import { FileText } from "lucide-react";
import { PostCard } from "@/features/posts/components/PostCard";
import { SectionHeader } from "@/features/search/components/UserSearchResults";
import type { PostWithDetails } from "@/types";

interface PostSearchResultsProps {
  posts: PostWithDetails[];
  query: string;
}

export function PostSearchResults({
  posts,
  query,
}: PostSearchResultsProps) {
  return (
    <div>
      <SectionHeader
        icon={<FileText className="w-4 h-4" />}
        label="Posts"
      />
      <div className="divide-y divide-border">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}