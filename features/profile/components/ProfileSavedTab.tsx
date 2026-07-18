"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { PostCard } from "@/features/posts/components/PostCard";
import { FeedSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { Bookmark, Loader2 } from "lucide-react";
import type { PostWithDetails } from "@/types";

interface ProfileSavedTabProps {
  currentUserId: string;
}

export function ProfileSavedTab({ currentUserId }: ProfileSavedTabProps) {
  const [posts, setPosts] = useState<PostWithDetails[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const fetchSaved = useCallback(async (cursor?: string) => {
    if (cursor) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const params = new URLSearchParams({
        limit: "10",
        ...(cursor && { cursor }),
      });
      const res = await fetch(`/api/bookmarks?${params}`);
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();

      if (cursor) {
        setPosts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          return [
            ...prev,
            ...json.data.filter(
              (p: PostWithDetails) => !existingIds.has(p.id)
            ),
          ];
        });
      } else {
        setPosts(json.data);
      }
      setNextCursor(json.nextCursor);
      setHasMore(json.hasMore);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  useEffect(() => {
    if (inView && hasMore && !isLoadingMore && nextCursor) {
      fetchSaved(nextCursor);
    }
  }, [inView, hasMore, isLoadingMore, nextCursor, fetchSaved]);

  if (isLoading) return <FeedSkeleton count={3} />;

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={<Bookmark className="w-12 h-12" />}
        title="No saved posts"
        description="Posts you bookmark will appear here."
        className="py-20"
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
        {isLoadingMore && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-sm text-muted-foreground">All saved posts loaded</p>
        )}
      </div>
    </div>
  );
}