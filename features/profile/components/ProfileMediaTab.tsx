"use client";

import { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import Image from "next/image";
import Link from "next/link";
import { Grid3X3, Loader2, Play } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/lib/constants";

interface MediaItem {
  id: string;
  url: string;
  type: string;
  postId: string;
}

interface ProfileMediaTabProps {
  userId: string;
}

export function ProfileMediaTab({ userId }: ProfileMediaTabProps) {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const { ref, inView } = useInView({ threshold: 0 });

  const fetchMedia = useCallback(
    async (cursor?: string) => {
      if (cursor) setIsLoadingMore(true);
      else setIsLoading(true);

      try {
        const params = new URLSearchParams({
          userId,
          limit: "12",
          ...(cursor && { cursor }),
        });
        const res = await fetch(`/api/users/${userId}/media?${params}`);
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();

        if (cursor) {
          setMedia((prev) => [...prev, ...json.data]);
        } else {
          setMedia(json.data);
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
    [userId]
  );

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  useEffect(() => {
    if (inView && hasMore && !isLoadingMore && nextCursor) {
      fetchMedia(nextCursor);
    }
  }, [inView, hasMore, isLoadingMore, nextCursor, fetchMedia]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-0.5 p-0.5">
        {Array.from({ length: 9 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square" />
        ))}
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <EmptyState
        icon={<Grid3X3 className="w-12 h-12" />}
        title="No media yet"
        description="Posts with photos or videos will appear here."
        className="py-20"
      />
    );
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-0.5">
        {media.map((item) => (
          <Link
            key={item.id}
            href={ROUTES.post(item.postId)}
            className="relative aspect-square group overflow-hidden bg-muted"
          >
            {item.type === "VIDEO" ? (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                <Play className="w-8 h-8 text-white" />
              </div>
            ) : (
              <Image
                src={item.url}
                alt="Media"
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 768px) 33vw, 200px"
              />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </Link>
        ))}
      </div>

      <div ref={ref} className="py-6 flex justify-center">
        {isLoadingMore && (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        )}
        {!hasMore && media.length > 0 && (
          <p className="text-sm text-muted-foreground">All media loaded</p>
        )}
      </div>
    </div>
  );
}