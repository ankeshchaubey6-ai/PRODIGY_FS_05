import { FeedSkeleton } from "@/components/shared/LoadingSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function BookmarksLoading() {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3">
        <Skeleton className="h-6 w-24" />
      </div>
      <FeedSkeleton count={3} />
    </div>
  );
}