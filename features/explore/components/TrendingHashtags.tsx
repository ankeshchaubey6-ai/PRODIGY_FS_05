"use client";

import { useState } from "react";
import Link from "next/link";
import { Hash, TrendingUp, Flame } from "lucide-react";
import { formatCount } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { demoTrendingHashtags } from "@/lib/demo-data";

interface TrendingHashtagsSectionProps {
  initialHashtags: { id: string; name: string; _count: { posts: number } }[];
}

export function TrendingHashtagsSection({
  initialHashtags,
}: TrendingHashtagsSectionProps) {
  const hashtags = initialHashtags.length > 0 ? initialHashtags : demoTrendingHashtags;

  return (
    <div className="p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h2 className="font-bold text-base text-foreground">
          Trending hashtags
        </h2>
      </div>

      {/* Hashtag grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {hashtags.map((hashtag, i) => (
          <Link
            key={hashtag.id}
            href={`${ROUTES.search}?q=%23${hashtag.name}&type=posts`}
            className="group relative flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-accent/40 transition-all"
          >
            {/* Rank */}
            <div className="absolute top-3 right-3 text-xs text-muted-foreground/40 font-mono">
              #{i + 1}
            </div>

            {/* Icon */}
            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <Hash className="w-5 h-5 text-primary" />
            </div>

            {/* Info */}
            <div className="min-w-0">
              <p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                #{hashtag.name}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <Flame className="w-3 h-3 text-orange-400" />
                <p className="text-xs text-muted-foreground">
                  {formatCount(hashtag._count.posts)} posts
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {hashtags.length === 0 && (
        <div className="text-center py-12">
          <Hash className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            No trending hashtags yet
          </p>
        </div>
      )}
    </div>
  );
}