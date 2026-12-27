import type { Profile } from "../types";
import { formatDates } from "../utils/formatDates";
import { Section } from "./Section";

export function Experience({ experience }: { experience: Profile["experience"] }) {
  if (experience.length === 0) return null;

  return (
    <Section title="Experience">
      <ul className="space-y-6">
        {experience.map((job, index) => (
          <li key={index}>
            {job.title && <h4 className="font-medium">{job.title}</h4>}
            {job.company && <p>{job.company}</p>}
            <p className="text-sm text-muted-foreground">{formatDates(job.start, job.end)}</p>
            {job.description && <p className="mt-2 whitespace-pre-line">{job.description}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
