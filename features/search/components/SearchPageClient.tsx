"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SearchBar } from "@/features/search/components/SearchBar";
import { SearchResults } from "@/features/search/components/SearchResults";
import { RecentSearches } from "@/features/search/components/RecentSearches";
import { TrendingSearches } from "@/features/search/components/TrendingSearches";
import { SearchTypeFilter } from "@/features/search/components/SearchTypeFilter";
import { useDebounce } from "@/hooks/useDebounce";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export type SearchType = "all" | "users" | "posts" | "hashtags";

export function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialType = (searchParams.get("type") as SearchType) ?? "all";

  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState<SearchType>(initialType);
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>(
    "smp:recent-searches",
    []
  );

  const debouncedQuery = useDebounce(query, 350);

  // Sync URL with search state
  useEffect(() => {
    if (debouncedQuery.trim()) {
      const params = new URLSearchParams();
      params.set("q", debouncedQuery.trim());
      if (activeType !== "all") params.set("type", activeType);
      router.replace(`/search?${params.toString()}`, { scroll: false });
    } else {
      router.replace("/search", { scroll: false });
    }
  }, [debouncedQuery, activeType, router]);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);

      if (value.trim().length >= 2) {
        setRecentSearches((prev) => {
          const filtered = prev.filter(
            (s) => s.toLowerCase() !== value.trim().toLowerCase()
          );
          return [value.trim(), ...filtered].slice(0, 10);
        });
      }
    },
    [setRecentSearches]
  );

  const handleClearRecent = (term: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== term));
  };

  const handleClearAllRecent = () => {
    setRecentSearches([]);
  };

  const handleRecentClick = (term: string) => {
    setQuery(term);
  };

  const hasQuery = debouncedQuery.trim().length > 0;

  return (
    <div>
      {/* Search input */}
      <div className="px-4 py-3 border-b border-border">
        <SearchBar
          value={query}
          onChange={handleSearch}
          placeholder="Search users, posts, hashtags…"
          autoFocus
        />
      </div>

      {hasQuery ? (
        <>
          {/* Type filter */}
          <SearchTypeFilter
            active={activeType}
            onChange={setActiveType}
          />

          {/* Results */}
          <SearchResults
            query={debouncedQuery.trim()}
            type={activeType}
          />
        </>
      ) : (
        <div className="divide-y divide-border">
          {/* Recent searches */}
          {recentSearches.length > 0 && (
            <RecentSearches
              searches={recentSearches}
              onSelect={handleRecentClick}
              onRemove={handleClearRecent}
              onClearAll={handleClearAllRecent}
            />
          )}

          {/* Trending searches */}
          <TrendingSearches onSelect={handleSearch} />
        </div>
      )}
    </div>
  );
}