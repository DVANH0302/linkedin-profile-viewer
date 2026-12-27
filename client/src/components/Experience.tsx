import { Briefcase } from "lucide-react";
import type { Profile } from "../types";
import { formatDates } from "../utils/formatDates";
import { Section } from "./Section";
import { TimelineItem } from "./TimelineItem";

export function Experience({ experience }: { experience: Profile["experience"] }) {
  if (experience.length === 0) return null;

  return (
    <Section title="Experience" icon={<Briefcase size={20} />}>
      <ul>
        {experience.map((job, index) => (
          <TimelineItem key={index}>
            {job.title && <h4 className="font-medium">{job.title}</h4>}
            {job.company && <p>{job.company}</p>}
            <p className="text-sm text-muted-foreground">{formatDates(job.start, job.end)}</p>
            {job.description && <p className="mt-2 whitespace-pre-line">{job.description}</p>}
          </TimelineItem>
        ))}
      </ul>
    </Section>
  );
}
