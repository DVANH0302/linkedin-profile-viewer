import type { Profile } from "../types";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card, CardContent } from "./ui/card";

// Takes only these four fields from Profile.
type Props = Pick<Profile, "name" | "headline" | "photoUrl" | "location">;

export function ProfileHeader({ name, headline, photoUrl, location }: Props) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        {/* Shows the initials if the photo is missing or does not load. */}
        <Avatar className="size-20 shrink-0">
          <AvatarImage src={photoUrl ?? undefined} alt={`Photo of ${name}`} />
          <AvatarFallback className="text-xl">{getInitials(name)}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <h2 className="text-xl font-bold">{name}</h2>
          {headline && <p>{headline}</p>}
          {location && <p className="text-sm text-muted-foreground">{location}</p>}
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
