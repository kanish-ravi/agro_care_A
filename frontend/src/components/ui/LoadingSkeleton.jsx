import { cn } from "@/lib/utils";

export const Skeleton = ({ className }) => (
  <div className={cn("shimmer rounded-xl bg-muted", className)} />
);

export const PageSkeleton = () => (
  <div className="page-shell space-y-6">
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-28" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Skeleton className="h-72 lg:col-span-1" />
      <Skeleton className="h-72 lg:col-span-2" />
    </div>
  </div>
);

export default Skeleton;
