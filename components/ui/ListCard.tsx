import type { ReactNode } from "react";
import { Eyebrow } from "./Typography";

// One card holding an eyebrow, a 28pt title and a stack of rows. The rows have no boxes, borders or
// dividers: only a 12pt gap separates them.
export default function ListCard({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  children: ReactNode;
}) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={titleId} className="card-surface scroll-mt-16 px-5 pt-5 pb-6">
      {eyebrow && <Eyebrow className="mb-0.5">{eyebrow}</Eyebrow>}
      <h3 id={titleId} className="text-card-title text-label">
        {title}
      </h3>
      <ul className="mt-5 flex flex-col gap-3">{children}</ul>
    </section>
  );
}
