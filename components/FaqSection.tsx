import { ChevronDown } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";

// Frequently asked questions, each one a collapsible row. Native <details> handles opening,
// keyboard use and screen readers with no client JavaScript. Content lives in config/storeInfo.ts.
export default function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto w-full max-w-[1440px] px-3 py-6 md:px-6 md:py-12">
      <h2 id="faq-title" className="mb-3 text-2xl font-semibold tracking-tight text-walnut md:mb-6 md:text-3xl dark:text-white">
        Preguntas frecuentes
      </h2>
      <div className="divide-y divide-walnut/15 overflow-hidden rounded-xl border border-walnut/15 bg-cream/70 dark:divide-white/10 dark:border-white/10 dark:bg-card">
        {storeInfo.faq.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-base font-medium text-walnut transition-colors hover:bg-walnut/5 md:px-6 dark:text-white dark:hover:bg-white/5 [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown
                className="h-5 w-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none dark:text-muted-foreground"
                aria-hidden="true"
              />
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-muted md:px-6 md:text-base dark:text-muted-foreground">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
