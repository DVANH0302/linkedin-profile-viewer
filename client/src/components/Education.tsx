import type { Profile } from "../types";
import { formatDates } from "../utils/formatDates";
import { Section } from "./Section";

export function Education({ education }: { education: Profile["education"] }) {
  if (education.length === 0) return null;

  return (
    <Section title="Education">
      <ul className="space-y-6">
        {education.map((study, index) => (
          <li key={index}>
            {study.school && <h4 className="font-medium">{study.school}</h4>}
            {/* "Bachelor, Computer Science", or only one of them. */}
            <p>{[study.degree, study.field].filter(Boolean).join(", ")}</p>
            <p className="text-sm text-muted-foreground">{formatDates(study.start, study.end)}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
