import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";

type Props = {
  title: string;
  icon: ReactNode;
  children: ReactNode; // Whatever is written between <Section> and </Section>.
};

// The box with a title that About, Experience, Education and Skills share.
export function Section({ title, icon, children }: Props) {
  return (
    <Card>
      <CardHeader>
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <span className="text-primary">{icon}</span>
          {title}
        </h3>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
