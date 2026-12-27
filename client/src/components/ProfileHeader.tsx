import { MapPin } from "lucide-react";
import type { Profile } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card, CardContent } from "./ui/card";

// Takes only these four fields from Profile.
type Props = Pick<Profile, "name" | "headline" | "photoUrl" | "location">;

export function ProfileHeader({ name, headline, photoUrl, location }: Props) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 sm:gap-6">
        {/* Shows the initials if the photo is missing or does not load. */}
        <Avatar className="size-20 shrink-0 sm:size-28">
          <AvatarImage src={photoUrl ?? undefined} alt={`Photo of ${name}`} />
          <AvatarFallback className="text-2xl">{getInitials(name)}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">{name}</h2>
          {headline && <p className="text-base">{headline}</p>}
          {location && (
            <p className="flex items-center gap-1 text-muted-foreground">
              <MapPin size={16} className="shrink-0" />
              {location}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// "Anna Example" -> "AE"
function getInitials(name: string) {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
