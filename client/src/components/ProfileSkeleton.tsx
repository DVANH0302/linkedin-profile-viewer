import { Skeleton } from "./ui/skeleton";

// Grey shapes in the place of the photo, name and text, shown while loading.
export function ProfileSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Loading profile. This can take a few seconds.
      </p>
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
