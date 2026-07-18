"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { PostCard } from "@/features/posts/components/PostCard";
import { FeedSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { Compass, Loader2 } from "lucide-react";
import { demoPosts } from "@/lib/demo-data";
import type { PostWithDetails } from "@/types";

interface ExploreFeedProps {
  initialPosts: PostWithDetails[];
  currentUserId: string;
}

export function ExploreFeed({
  initialPosts,
  currentUserId,
}: ExploreFeedProps) {
  const [posts, setPosts] = useState<PostWithDetails[]>(
    initialPosts.length > 0 ? initialPosts : demoPosts
  );
  const [nextCursor, setNextCursor] = useState<string | null>(
    initialPosts.length >= 20
      ? initialPosts[initialPosts.length - 1]?.id ?? null
      : null
  );
  const [hasMore, setHasMore] = useState(initialPosts.length >= 20);
  const [isLoading, setIsLoading] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || !nextCursor) return;
    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/explore?cursor=${nextCursor}&limit=10`
      );
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();

      setPosts((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        return [
          ...prev,
          ...json.data.filter((p: PostWithDetails) => !ids.has(p.id)),
        ];
      });
      setNextCursor(json.nextCursor);
      setHasMore(json.hasMore);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, nextCursor]);

  useEffect(() => {
    if (inView) loadMore();
  }, [inView, loadMore]);

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={<Compass className="w-12 h-12" />}
        title="Nothing trending right now"
        description="Check back later for trending content."
        className="py-24"
      />
    );
  }

  return (
    <div>
      <div className="divide-y divide-border">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      <div ref={ref} className="py-6 flex justify-center">
        {isLoading && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-sm text-muted-foreground">
            You've seen it all
          </p>
        )}
      </div>
    </div>
  );
}