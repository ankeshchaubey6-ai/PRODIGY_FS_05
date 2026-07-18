"use client";

import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { SectionHeader } from "@/features/search/components/UserSearchResults";

interface HashtagSearchResultsProps {
  hashtags: { id: string; name: string; _count: { posts: number } }[];
  query: string;
}

export function HashtagSearchResults({
  hashtags,
  query,
}: HashtagSearchResultsProps) {
  return (
    <div>
      <SectionHeader
        icon={<Hash className="w-4 h-4" />}
        label="Hashtags"
      />
      <div className="divide-y divide-border">
        {hashtags.map((hashtag) => (
          <Link
            key={hashtag.id}
            href={`${ROUTES.search}?q=%23${hashtag.name}&type=posts`}
            className="flex items-center gap-3 px-4 py-3.5 hover:bg-accent/40 transition-colors group"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Hash className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                #{hashtag.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatCount(hashtag._count.posts)} posts
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-muted-foreground/40 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}