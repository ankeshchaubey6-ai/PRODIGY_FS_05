"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Loader2,
} from "lucide-react";
import { toggleLike } from "@/actions/like.actions";
import { toggleBookmark } from "@/actions/bookmark.actions";
import { toast } from "@/components/ui/use-toast";
import { formatCount, cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { PostWithDetails } from "@/types";

interface PostActionsProps {
  post: PostWithDetails;
}

export function PostActions({ post }: PostActionsProps) {
  const [liked, setLiked] = useState(post.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(post._count.likes);
  const [bookmarked, setBookmarked] = useState(post.isBookmarked ?? false);
  const [bookmarkCount, setBookmarkCount] = useState(post._count.bookmarks);
  const [likePending, startLikeTransition] = useTransition();
  const [bookmarkPending, startBookmarkTransition] = useTransition();

  const handleLike = () => {
    startLikeTransition(async () => {
      const prev = liked;
      setLiked(!prev);
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      try {
        const result = await toggleLike({ postId: post.id });
        setLiked(result.liked);
        setLikeCount(result.count);
      } catch {
        setLiked(prev);
        setLikeCount((c) => (prev ? c + 1 : c - 1));
        toast({
          title: "Failed to like post",
          variant: "destructive",
        });
      }
    });
  };

  const handleBookmark = () => {
    startBookmarkTransition(async () => {
      const prev = bookmarked;
      setBookmarked(!prev);
      setBookmarkCount((c) => (prev ? c - 1 : c + 1));
      try {
        const result = await toggleBookmark(post.id);
        setBookmarked(result.bookmarked);
        setBookmarkCount(result.count);
      } catch {
        setBookmarked(prev);
        setBookmarkCount((c) => (prev ? c + 1 : c - 1));
        toast({
          title: "Failed to bookmark post",
          variant: "destructive",
        });
      }
    });
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${ROUTES.post(post.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ url, title: post.author.name });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copied to clipboard!" });
      }
    } catch {
      // User cancelled share
    }
  };

  return (
    <div className="flex items-center gap-1 -ml-2 mt-1">
      {/* Like */}
      <button
        onClick={handleLike}
        disabled={likePending}
        className={cn(
          "group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-all text-sm",
          liked
            ? "text-red-500"
            : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
        )}
      >
        <Heart
          className={cn(
            "w-4 h-4 transition-all group-hover:scale-110",
            liked && "fill-current"
          )}
        />
        {likeCount > 0 && (
          <span className="text-xs tabular-nums">{formatCount(likeCount)}</span>
        )}
      </button>

      {/* Comments */}
      <Link
        href={ROUTES.post(post.id)}
        className="group flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-blue-400 hover:bg-blue-400/10 transition-all text-sm"
      >
        <MessageCircle className="w-4 h-4 transition-transform group-hover:scale-110" />
        {post._count.comments > 0 && (
          <span className="text-xs tabular-nums">
            {formatCount(post._count.comments)}
          </span>
        )}
      </Link>

      {/* Bookmark */}
      <button
        onClick={handleBookmark}
        disabled={bookmarkPending}
        className={cn(
          "group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-all text-sm",
          bookmarked
            ? "text-primary"
            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
        )}
      >
        <Bookmark
          className={cn(
            "w-4 h-4 transition-transform group-hover:scale-110",
            bookmarked && "fill-current"
          )}
        />
        {bookmarkCount > 0 && (
          <span className="text-xs tabular-nums">
            {formatCount(bookmarkCount)}
          </span>
        )}
      </button>

      {/* Share */}
      <button
        onClick={handleShare}
        className="group flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-green-400 hover:bg-green-400/10 transition-all text-sm"
      >
        <Share2 className="w-4 h-4 transition-transform group-hover:scale-110" />
      </button>
    </div>
  );
}