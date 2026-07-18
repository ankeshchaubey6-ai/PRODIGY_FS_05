import { Skeleton } from "@/components/ui/skeleton";
import { PostSkeleton } from "@/components/shared/LoadingSkeleton";

export default function PostLoading() {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Skeleton className="w-8 h-8 rounded-xl" />
        <Skeleton className="h-5 w-12" />
      </div>

      <div className="border-b border-border">
        <PostSkeleton className="border-0 rounded-none" />
      </div>

      {/* Comment form skeleton */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex gap-3">
          <Skeleton className="w-8 h-8 rounded-full shrink-0" />
          <Skeleton className="flex-1 h-10 rounded-2xl" />
        </div>
      </div>

      {/* Comment header skeleton */}
      <div className="border-b border-border px-4 py-3">
        <Skeleton className="h-4 w-28" />
      </div>

      {/* Comment skeletons */}
      <div className="divide-y divide-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-3 px-4 py-3">
            <Skeleton className="w-8 h-8 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex gap-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-16" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <div className="flex gap-3 mt-1">
                <Skeleton className="h-6 w-12 rounded-lg" />
                <Skeleton className="h-6 w-14 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}