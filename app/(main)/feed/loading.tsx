import { FeedSkeleton } from "@/components/shared/LoadingSkeleton";

export default function FeedLoading() {
  return (
    <div className="min-h-screen">
      {/* Header skeleton */}
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3">
        <div className="h-6 w-16 bg-muted animate-pulse rounded-lg" />
      </div>

      {/* Create post skeleton */}
      <div className="border-b border-border px-4 py-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-muted animate-pulse shrink-0" />
          <div className="flex-1">
            <div className="h-10 w-full rounded-xl bg-muted animate-pulse" />
          </div>
        </div>
      </div>

      <FeedSkeleton count={4} />
    </div>
  );
}