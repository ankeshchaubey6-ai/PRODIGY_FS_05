import { Skeleton } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 glass border-b border-border px-4 py-3">
        <Skeleton className="h-6 w-16" />
      </div>
      <div className="px-4 py-3 border-b border-border">
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>
      <div className="p-4 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="w-9 h-9 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}