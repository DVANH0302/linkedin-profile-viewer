import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";

// Grey shapes in the place of the photo, name and text, shown while loading.
export function ProfileSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Loading profile. This can take a few seconds.
      </p>
      <Card>
        <CardContent className="flex items-center gap-4 sm:gap-6">
          <Skeleton className="size-20 shrink-0 rounded-full sm:size-28" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="space-y-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    </div>
  );
}
