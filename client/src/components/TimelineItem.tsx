import type { ReactNode } from "react";

// One item of a list with a dot, and a line down to the next item.
// "group" lets the line know when its <li> is the last one, so it can hide.
export function TimelineItem({ children }: { children: ReactNode }) {
  return (
    <li className="group relative pb-6 pl-6 last:pb-0">
      <span className="absolute top-1.5 -bottom-1.5 left-1 w-px bg-border group-last:hidden" />
      <span className="absolute top-1.5 left-0 size-2.25 rounded-full bg-primary" />
      {children}
    </li>
  );
}
