import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";

type Props = {
  title: string;
  children: ReactNode; // Whatever is written between <Section> and </Section>.
};

// The box with a title that About, Experience, Education and Skills share.
export function Section({ title, children }: Props) {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">{title}</h3>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
