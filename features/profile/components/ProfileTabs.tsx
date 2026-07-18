"use client";

import { useState } from "react";
import { Grid3X3, Heart, Bookmark, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfilePostsTab } from "@/features/profile/components/ProfilePostsTab";
import { ProfileLikedTab } from "@/features/profile/components/ProfileLikedTab";
import { ProfileSavedTab } from "@/features/profile/components/ProfileSavedTab";
import { ProfileMediaTab } from "@/features/profile/components/ProfileMediaTab";
import type { User } from "@prisma/client";

interface ProfileTabsProps {
  user: User & { _count: { posts: number } };
  isOwnProfile: boolean;
  currentUserId: string;
}

const TABS = [
  { id: "posts", label: "Posts", icon: FileText },
  { id: "media", label: "Media", icon: Grid3X3 },
  { id: "liked", label: "Liked", icon: Heart },
  { id: "saved", label: "Saved", icon: Bookmark },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ProfileTabs({
  user,
  isOwnProfile,
  currentUserId,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("posts");

  // Only show saved tab to profile owner
  const visibleTabs = isOwnProfile
    ? TABS
    : TABS.filter((t) => t.id !== "saved");

  return (
    <div>
      {/* Tab bar */}
      <div className="sticky top-[57px] md:top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors border-b-2 relative",
                  isActive
                    ? "text-foreground border-primary"
                    : "text-muted-foreground border-transparent hover:text-foreground hover:bg-accent/50"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4",
                    isActive ? "text-foreground" : "text-muted-foreground"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="min-h-64">
        {activeTab === "posts" && (
          <ProfilePostsTab user={user} currentUserId={currentUserId} />
        )}
        {activeTab === "media" && (
          <ProfileMediaTab userId={user.id} />
        )}
        {activeTab === "liked" && (
          <ProfileLikedTab userId={user.id} currentUserId={currentUserId} />
        )}
        {activeTab === "saved" && isOwnProfile && (
          <ProfileSavedTab currentUserId={currentUserId} />
        )}
      </div>
    </div>
  );
}