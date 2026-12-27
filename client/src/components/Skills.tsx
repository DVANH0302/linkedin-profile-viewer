import { Sparkles } from "lucide-react";
import { Section } from "./Section";
import { Badge } from "./ui/badge";

export function Skills({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null;

  return (
    <Section title="Skills" icon={<Sparkles size={20} />}>
      <ul className="flex flex-wrap gap-2">
        {skills.map((skill, index) => (
          <li key={index}>
            {/* These classes let a very long skill wrap instead of being cut off. */}
            <Badge variant="secondary" className="h-auto whitespace-normal">
              {skill}
            </Badge>
          </li>
        ))}
      </ul>
    </Section>
  );
}
