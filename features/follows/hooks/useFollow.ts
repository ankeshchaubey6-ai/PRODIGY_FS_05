import { useState, useCallback } from "react";
import { toggleFollow } from "@/actions/follow.actions";
import { toast } from "@/components/ui/use-toast";

interface UseFollowOptions {
  onSuccess?: (isFollowing: boolean) => void;
}

export function useFollow(
  targetUserId: string,
  initialIsFollowing: boolean,
  options: UseFollowOptions = {}
) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isPending, setIsPending] = useState(false);

  const toggle = useCallback(async () => {
    if (isPending) return;
    const prev = isFollowing;
    setIsPending(true);
    setIsFollowing(!prev);

    try {
      const result = await toggleFollow(targetUserId);
      setIsFollowing(result.following);
      options.onSuccess?.(result.following);
    } catch (err) {
      setIsFollowing(prev);
      toast({
        title: "Failed to update follow status",
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  }, [isPending, isFollowing, targetUserId, options]);

  return { isFollowing, isPending, toggle };
}