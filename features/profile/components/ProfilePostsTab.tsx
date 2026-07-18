"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { PostCard } from "@/features/posts/components/PostCard";
import { FeedSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { FileText, Loader2 } from "lucide-react";
import { demoPosts } from "@/lib/demo-data";
import type { PostWithDetails } from "@/types";
import type { User } from "@prisma/client";

interface ProfilePostsTabProps {
  user: User;
  currentUserId: string;
}

export function ProfilePostsTab({ user, currentUserId }: ProfilePostsTabProps) {
  const [posts, setPosts] = useState<PostWithDetails[]>(demoPosts);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const fetchPosts = useCallback(
    async (cursor?: string) => {
      if (cursor) setIsLoadingMore(true);
      else setIsLoading(true);

      try {
        const params = new URLSearchParams({
          authorId: user.id,
          limit: "10",
          ...(cursor && { cursor }),
        });
        const res = await fetch(`/api/posts?${params}`);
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
        // silent fail
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [user.id]
  );

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    if (inView && hasMore && !isLoadingMore && nextCursor) {
      fetchPosts(nextCursor);
    }
  }, [inView, hasMore, isLoadingMore, nextCursor, fetchPosts]);

  const handleDeleted = (postId: string) =>
    setPosts((prev) => prev.filter((p) => p.id !== postId));

  const handleUpdated = (updated: PostWithDetails) =>
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  if (isLoading) return <FeedSkeleton count={3} />;

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="w-12 h-12" />}
        title="No posts yet"
        description={
          user.id === currentUserId
            ? "Share your first post with the world."
            : `${user.name} hasn't posted anything yet.`
        }
        className="py-20"
      />
    );
  }

  return (
    <div>
      <div className="divide-y divide-border">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onDeleted={handleDeleted}
            onUpdated={handleUpdated}
          />
        ))}
      </div>
      <div ref={ref} className="py-6 flex justify-center">
        {isLoadingMore && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && posts.length > 0 && (
          <p className="text-sm text-muted-foreground">
            All posts loaded
          </p>
        )}
      </div>
    </div>
  );
}