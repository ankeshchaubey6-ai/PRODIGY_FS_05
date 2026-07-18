import { Skeleton } from "@/components/ui/skeleton";

export function NotificationsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 px-4 py-4">
          {/* Avatar skeleton */}
          <div className="relative shrink-0">
            <Skeleton className="w-10 h-10 rounded-full" />
            <Skeleton className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full" />
          </div>

          {/* Content skeleton */}
          <div className="flex-1 space-y-2 pt-0.5">
            <div className="flex gap-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-36" />
            </div>
            <Skeleton className="h-3 w-20" />
          </div>

          {/* Thumbnail skeleton */}
          <Skeleton className="shrink-0 w-10 h-10 rounded-lg" />
        </div>
      ))}
    </div>
  );
}