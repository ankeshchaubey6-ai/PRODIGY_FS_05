"use client";

import { useState } from "react";
import { TrendingHashtagsSection } from "@/features/explore/components/TrendingHashtagsSection";
import { RecommendedUsersSection } from "@/features/explore/components/RecommendedUsersSection";
import { ExploreFeed } from "@/features/explore/components/ExploreFeed";
import { cn } from "@/lib/utils";
import type { User, PostWithDetails } from "@/types";

const TABS = [
  { id: "trending", label: "Trending" },
  { id: "people", label: "People" },
  { id: "hashtags", label: "Hashtags" },
] as const;

type ExploreTab = (typeof TABS)[number]["id"];

interface ExploreClientProps {
  initialHashtags: { id: string; name: string; _count: { posts: number } }[];
  initialPosts: PostWithDetails[];
  initialUsers: (User & {
    _count: { recvFollows: number; posts: number };
    isFollowing: boolean;
  })[];
  currentUserId: string;
}

export function ExploreClient({
  initialHashtags,
  initialPosts,
  initialUsers,
  currentUserId,
}: ExploreClientProps) {
  const [activeTab, setActiveTab] = useState<ExploreTab>("trending");

  return (
    <div>
      {/* Tab bar */}
      <div className="flex border-b border-border sticky top-[57px] md:top-[53px] z-20 bg-background/95 backdrop-blur-sm">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 py-3.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === tab.id
                ? "text-foreground border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground hover:bg-accent/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "trending" && (
        <ExploreFeed
          initialPosts={initialPosts}
          currentUserId={currentUserId}
        />
      )}

      {activeTab === "people" && (
        <RecommendedUsersSection
          initialUsers={initialUsers}
          currentUserId={currentUserId}
        />
      )}

      {activeTab === "hashtags" && (
        <TrendingHashtagsSection initialHashtags={initialHashtags} />
      )}
    </div>
  );
}