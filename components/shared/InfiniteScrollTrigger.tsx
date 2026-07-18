"use client";

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { Loader2 } from "lucide-react";

interface InfiniteScrollTriggerProps {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  endMessage?: string;
  className?: string;
}

export function InfiniteScrollTrigger({
  hasMore,
  isLoading,
  onLoadMore,
  endMessage = "You've reached the end",
  className,
}: InfiniteScrollTriggerProps) {
  const { ref, inView } = useInView({ threshold: 0 });

  useEffect(() => {
    if (inView && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [inView, hasMore, isLoading, onLoadMore]);

  return (
    <div
      ref={ref}
      className={`py-6 flex justify-center ${className ?? ""}`}
    >
      {isLoading && (
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      )}
      {!hasMore && !isLoading && (
        <p className="text-sm text-muted-foreground">{endMessage}</p>
      )}
    </div>
  );
}