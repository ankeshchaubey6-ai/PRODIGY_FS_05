"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleFollow } from "@/actions/follow.actions";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

interface FollowButtonWrapperProps {
  targetUserId: string;
  currentUserId: string;
  initialIsFollowing?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function FollowButtonWrapper({
  targetUserId,
  currentUserId,
  initialIsFollowing = false,
  size = "sm",
  className,
}: FollowButtonWrapperProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isPending, startTransition] = useTransition();

  if (targetUserId === currentUserId) return null;

  const handleToggle = () => {
    startTransition(async () => {
      const prev = isFollowing;
      setIsFollowing(!prev);

      try {
        const result = await toggleFollow(targetUserId);
        setIsFollowing(result.following);
      } catch {
        setIsFollowing(prev);
        toast({
          title: "Something went wrong",
          description: "Could not update follow status.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Button
      size={size}
      variant={isFollowing ? "outline" : "default"}
      onClick={handleToggle}
      disabled={isPending}
      className={cn(
        "shrink-0 rounded-xl font-medium transition-all",
        size === "sm" && "h-8 text-xs px-3",
        className
      )}
    >
      {isPending ? (
        <span className="flex items-center gap-1.5">
          <svg
            className="animate-spin h-3 w-3"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </span>
      ) : isFollowing ? (
        "Following"
      ) : (
        "Follow"
      )}
    </Button>
  );
}