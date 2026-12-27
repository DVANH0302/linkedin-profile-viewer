import { GraduationCap } from "lucide-react";
import type { Profile } from "../types";
import { formatDates } from "../utils/formatDates";
import { Section } from "./Section";
import { TimelineItem } from "./TimelineItem";

export function Education({ education }: { education: Profile["education"] }) {
  if (education.length === 0) return null;

  return (
    <Section title="Education" icon={<GraduationCap size={20} />}>
      <ul>
        {education.map((study, index) => (
          <TimelineItem key={index}>
            {study.school && <h4 className="font-medium">{study.school}</h4>}
            {/* "Bachelor, Computer Science", or only one of them. */}
            <p>{[study.degree, study.field].filter(Boolean).join(", ")}</p>
            <p className="text-sm text-muted-foreground">{formatDates(study.start, study.end)}</p>
          </TimelineItem>
        ))}
      </ul>
    </Section>
  );
}
