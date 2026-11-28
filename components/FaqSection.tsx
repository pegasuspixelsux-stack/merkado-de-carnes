import { Plus } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";

// Frequently asked questions: a centred title and an accordion, up to 1000px wide. Each question
// opens its answer; the plus turns into an × while open. Native <details> handles toggling,
// keyboard and screen readers with no client JavaScript. Content lives in config/storeInfo.ts.
export default function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto mt-20 w-full max-w-[1000px] scroll-mt-20 md:mt-32">
      <h2 id="faq-title" className="text-center text-card-title text-label md:text-large-title">
        Preguntas frecuentes
      </h2>
      <div className="mt-8 flex flex-col gap-3 md:mt-10">
        {storeInfo.faq.map((item) => (
          <details key={item.q} className="card-surface group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-row-title font-semibold text-label [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                aria-hidden="true"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pill text-pill-text transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
              >
                <Plus className="h-4 w-4" strokeWidth={2.6} />
              </span>
            </summary>
            <p className="px-5 pb-5 font-serif text-[17px] leading-[25px] text-secondary-label">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
