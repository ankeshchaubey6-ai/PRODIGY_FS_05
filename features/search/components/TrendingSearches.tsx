"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Hash, Loader2 } from "lucide-react";
import { formatCount } from "@/lib/utils";

interface TrendingHashtag {
  id: string;
  name: string;
  _count: { posts: number };
}

interface TrendingSearchesProps {
  onSelect: (term: string) => void;
}

export function TrendingSearches({ onSelect }: TrendingSearchesProps) {
  const [hashtags, setHashtags] = useState<TrendingHashtag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/trending?type=hashtags&limit=8")
      .then((r) => r.json())
      .then((json) => setHashtags(json.data?.hashtags ?? []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="py-2">
      <div className="px-4 py-2">
        <p className="text-sm font-semibold text-foreground">
          Trending on SMP
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div>
          {hashtags.map((hashtag, i) => (
            <button
              key={hashtag.id}
              onClick={() => onSelect(`#${hashtag.name}`)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/40 transition-colors text-left group"
            >
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Hash className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  #{hashtag.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCount(hashtag._count.posts)} posts
                </p>
              </div>
              <span className="text-xs text-muted-foreground font-mono shrink-0">
                #{i + 1}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}