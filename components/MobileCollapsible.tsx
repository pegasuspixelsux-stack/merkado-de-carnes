"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

// A homepage section that collapses behind its heading on phones (closed by default) and is
// always open from md up, where the heading is plain text and there is nothing to toggle.
export default function MobileCollapsible({
  id,
  title,
  className = "",
  children,
}: {
  id: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  // Following a link to this section (e.g. the nav's /#faq) opens it.
  useEffect(() => {
    const check = () => window.location.hash === `#${id}` && setOpen(true);
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [id]);
  const heading = "text-2xl font-semibold tracking-tight text-walnut md:text-3xl dark:text-white";

  return (
    <section id={id} aria-labelledby={`${id}-title ${id}-toggle`} className={className}>
      {/* Phones: the heading is a toggle. */}
      <h2 className="m-0 md:hidden">
        <button
          id={`${id}-toggle`}
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((o) => !o)}
          className={`flex w-full items-center justify-between gap-4 py-2 text-left ${heading}`}
        >
          {title}
          <ChevronDown
            className={`h-6 w-6 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none dark:text-muted-foreground ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      </h2>
      {/* md and up: a plain heading, content always shown. */}
      <h2 id={`${id}-title`} className={`mb-6 hidden md:block ${heading}`}>
        {title}
      </h2>

      <div id={`${id}-panel`} className={`${open ? "mt-3 block" : "hidden"} md:mt-0 md:block`}>
        {children}
      </div>
    </section>
  );
}
