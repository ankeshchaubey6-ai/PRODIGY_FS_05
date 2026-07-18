"use client";

import { useState, useEffect } from "react";
import { UserSearchResults } from "@/features/search/components/UserSearchResults";
import { PostSearchResults } from "@/features/search/components/PostSearchResults";
import { HashtagSearchResults } from "@/features/search/components/HashtagSearchResults";
import { Loader2 } from "lucide-react";
import type { SearchType } from "@/features/search/components/SearchPageClient";
import type { User, PostWithDetails } from "@/types";

interface SearchResultsProps {
  query: string;
  type: SearchType;
}

interface SearchData {
  users: (User & { _count: { recvFollows: number; posts: number } })[];
  posts: PostWithDetails[];
  hashtags: { id: string; name: string; _count: { posts: number } }[];
}

export function SearchResults({ query, type }: SearchResultsProps) {
  const [data, setData] = useState<SearchData>({
    users: [],
    posts: [],
    hashtags: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query || query.length < 1) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams({ q: query, type });

    fetch(`/api/search?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Search failed");
        return res.json();
      })
      .then((json) => {
        setData(json.data);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError("Search failed. Please try again.");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [query, type]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  const hasResults =
    data.users.length > 0 ||
    data.posts.length > 0 ||
    data.hashtags.length > 0;

  if (!hasResults) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <p className="text-base font-semibold text-foreground mb-1">
          No results for "{query}"
        </p>
        <p className="text-sm text-muted-foreground">
          Try different keywords or check your spelling.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Users section */}
      {(type === "all" || type === "users") && data.users.length > 0 && (
        <UserSearchResults users={data.users} query={query} />
      )}

      {/* Hashtags section */}
      {(type === "all" || type === "hashtags") &&
        data.hashtags.length > 0 && (
          <HashtagSearchResults hashtags={data.hashtags} query={query} />
        )}

      {/* Posts section */}
      {(type === "all" || type === "posts") && data.posts.length > 0 && (
        <PostSearchResults posts={data.posts} query={query} />
      )}
    </div>
  );
}