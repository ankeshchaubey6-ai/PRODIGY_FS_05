import { ProfileSkeleton } from "@/components/shared/LoadingSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="min-h-screen">
      <ProfileSkeleton />

      {/* Tabs skeleton */}
      <div className="flex border-b border-border mt-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 py-3.5 flex justify-center">
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>

      {/* Posts skeleton */}
      <div className="divide-y divide-border">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="px-4 py-4">
            <div className="flex gap-3">
              <Skeleton className="w-10 h-10 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}