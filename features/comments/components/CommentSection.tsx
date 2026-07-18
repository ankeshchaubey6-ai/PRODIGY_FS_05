"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { CommentForm } from "@/features/comments/components/CommentForm";
import { CommentCard } from "@/features/comments/components/CommentCard";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { MessageCircle, Loader2 } from "lucide-react";
import { demoComments } from "@/lib/demo-data";
import type { CommentWithDetails } from "@/types";

interface CommentSectionProps {
  postId: string;
  currentUserId: string;
  commentCount: number;
}

export function CommentSection({
  postId,
  currentUserId,
  commentCount,
}: CommentSectionProps) {
  const [comments, setComments] = useState<CommentWithDetails[]>(demoComments);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const fetchComments = useCallback(
    async (cursor?: string) => {
      if (cursor) setIsLoadingMore(true);
      else setIsLoading(true);

      try {
        const params = new URLSearchParams({
          limit: "10",
          ...(cursor && { cursor }),
        });
        const res = await fetch(
          `/api/posts/${postId}/comments?${params}`
        );
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();

        if (cursor) {
          setComments((prev) => {
            const ids = new Set(prev.map((c) => c.id));
            return [
              ...prev,
              ...json.data.filter(
                (c: CommentWithDetails) => !ids.has(c.id)
              ),
            ];
          });
        } else {
          setComments(json.data);
        }
        setNextCursor(json.nextCursor);
        setHasMore(json.hasMore);
      } catch {
        // silent
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [postId]
  );

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  useEffect(() => {
    if (inView && hasMore && !isLoadingMore && nextCursor) {
      fetchComments(nextCursor);
    }
  }, [inView, hasMore, isLoadingMore, nextCursor, fetchComments]);

  const handleCommentAdded = (comment: CommentWithDetails) => {
    setComments((prev) => [comment, ...prev]);
  };

  const handleCommentDeleted = (commentId: string) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleCommentUpdated = (updated: CommentWithDetails) => {
    setComments((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  return (
    <div>
      {/* Comment form */}
      {currentUserId && (
        <div className="border-b border-border px-4 py-3">
          <CommentForm
            postId={postId}
            currentUserId={currentUserId}
            onCommentAdded={handleCommentAdded}
          />
        </div>
      )}

      {/* Comments header */}
      <div className="px-4 py-3 border-b border-border flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-semibold text-foreground">
          {commentCount} {commentCount === 1 ? "comment" : "comments"}
        </span>
      </div>

      {/* Comment list */}
      {isLoading ? (
        <div className="divide-y divide-border">
          {Array.from({ length: 3 }).map((_, i) => (
            <CommentSkeleton key={i} />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<MessageCircle className="w-10 h-10" />}
          title="No comments yet"
          description="Be the first to share your thoughts."
          className="py-16"
        />
      ) : (
        <div className="divide-y divide-border">
          {comments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              postId={postId}
              currentUserId={currentUserId}
              onDeleted={handleCommentDeleted}
              onUpdated={handleCommentUpdated}
            />
          ))}
        </div>
      )}

      {/* Infinite scroll trigger */}
      <div ref={ref} className="py-4 flex justify-center">
        {isLoadingMore && (
          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        )}
        {!hasMore && comments.length > 3 && (
          <p className="text-xs text-muted-foreground">
            All comments loaded
          </p>
        )}
      </div>
    </div>
  );
}

function CommentSkeleton() {
  return (
    <div className="flex gap-3 px-4 py-3">
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-16" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex gap-3">
          <Skeleton className="h-6 w-12 rounded-lg" />
          <Skeleton className="h-6 w-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}