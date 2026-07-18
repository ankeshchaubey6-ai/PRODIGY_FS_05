import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { SearchPageClient } from "@/features/search/components/SearchPageClient";

export const metadata: Metadata = {
  title: "Search",
};

export default function SearchPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center gap-2">
        <Search className="w-5 h-5 text-muted-foreground" />
        <h1 className="font-bold text-lg text-foreground">Search</h1>
      </div>

      <Suspense fallback={<SearchFallback />}>
        <SearchPageClient />
      </Suspense>
    </div>
  );
}

function SearchFallback() {
  return (
    <div className="p-4">
      <div className="h-11 w-full rounded-xl bg-muted animate-pulse mb-4" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 items-center">
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-32 bg-muted animate-pulse rounded" />
              <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}