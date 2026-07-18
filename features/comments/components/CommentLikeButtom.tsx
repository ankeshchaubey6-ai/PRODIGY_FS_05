"use client";

import { useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleLike } from "@/actions/like.actions";
import { toast } from "@/components/ui/use-toast";
import { formatCount, cn } from "@/lib/utils";

interface CommentLikeButtonProps {
  commentId: string;
  initialLiked: boolean;
  initialCount: number;
  onLikeChange: (liked: boolean, count: number) => void;
}

export function CommentLikeButton({
  commentId,
  initialLiked,
  initialCount,
  onLikeChange,
}: CommentLikeButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      const optimisticLiked = !initialLiked;
      const optimisticCount = initialLiked
        ? initialCount - 1
        : initialCount + 1;
      onLikeChange(optimisticLiked, optimisticCount);

      try {
        const result = await toggleLike({ commentId });
        onLikeChange(result.liked, result.count);
      } catch {
        // Revert
        onLikeChange(initialLiked, initialCount);
        toast({
          title: "Failed to like comment",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-all text-xs",
        initialLiked
          ? "text-red-500"
          : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
      )}
    >
      <Heart
        className={cn(
          "w-3.5 h-3.5 transition-all group-hover:scale-110",
          initialLiked && "fill-current"
        )}
      />
      {initialCount > 0 && (
        <span className="tabular-nums">{formatCount(initialCount)}</span>
      )}
    </button>
  );
}