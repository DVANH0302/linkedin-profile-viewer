import { Download } from "lucide-react";
import type { Profile } from "../types";
import { downloadProfile } from "../utils/downloadProfile";
import { About } from "./About";
import { Education } from "./Education";
import { Experience } from "./Experience";
import { ProfileHeader } from "./ProfileHeader";
import { Skills } from "./Skills";
import { Button } from "./ui/button";

// The whole profile, in order. Each section hides itself when it is empty.
export function ProfileView({ profile }: { profile: Profile }) {
  return (
    // wrap-anywhere: long words and links wrap, so a phone never scrolls sideways.
    <article className="space-y-4 wrap-anywhere">
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => downloadProfile(profile)}>
          <Download />
          Download JSON
        </Button>
      </div>
      <ProfileHeader
        name={profile.name}
        headline={profile.headline}
        photoUrl={profile.photoUrl}
        location={profile.location}
      />
      <About about={profile.about} />
      <Experience experience={profile.experience} />
      <Education education={profile.education} />
      <Skills skills={profile.skills} />
    </article>
  );
}
