"use client";

import { useCallback, useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { InfiniteScrollTrigger } from "@/components/shared/InfiniteScrollTrigger";
import { PostCard } from "@/features/posts/components/PostCard";
import { Sparkles } from "lucide-react";
import { demoPosts } from "@/lib/demo-data";
import type { PaginatedResponse, PostWithDetails } from "@/types";

interface FeedClientProps {
  initialData: PaginatedResponse<PostWithDetails>;
}

export function FeedClient({ initialData }: FeedClientProps) {
  const [posts, setPosts] = useState<PostWithDetails[]>(
    initialData.data.length > 0 ? initialData.data : demoPosts
  );
  const [nextCursor, setNextCursor] = useState<string | null | undefined>(
    initialData.nextCursor
  );
  const [hasMore, setHasMore] = useState(initialData.hasMore);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !nextCursor) return;
    setIsLoading(true);

    try {
      const response = await fetch(`/api/posts?cursor=${nextCursor}&limit=10`);
      if (!response.ok) throw new Error("Failed to load more posts");
      const json: PaginatedResponse<PostWithDetails> = await response.json();

      setPosts((current) => {
        const existingIds = new Set(current.map((post) => post.id));
        return [
          ...current,
          ...json.data.filter((post) => !existingIds.has(post.id)),
        ];
      });
      setNextCursor(json.nextCursor ?? null);
      setHasMore(json.hasMore);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [hasMore, isLoading, nextCursor]);

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles className="w-12 h-12" />}
        title="Nothing to see yet"
        description="When people you follow start posting, their updates will show up here."
        className="py-24"
      />
    );
  }

  return (
    <div className="divide-y divide-border">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      <InfiniteScrollTrigger
        hasMore={hasMore}
        isLoading={isLoading}
        onLoadMore={loadMore}
        endMessage="You're all caught up"
      />
    </div>
  );
}
