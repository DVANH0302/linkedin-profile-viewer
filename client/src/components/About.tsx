import { User } from "lucide-react";
import { Section } from "./Section";

export function About({ about }: { about: string | null }) {
  if (!about) return null;

  return (
    <Section title="About" icon={<User size={20} />}>
      {/* whitespace-pre-line keeps the line breaks of the original text. */}
      <p className="whitespace-pre-line">{about}</p>
    </Section>
  );
}
