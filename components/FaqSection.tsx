import { storeInfo } from "@/config/storeInfo";
import MobileCollapsible from "@/components/MobileCollapsible";

// Frequently asked questions. On phones the whole section collapses behind its heading; from md
// up every question and answer is shown. Content lives in config/storeInfo.ts.
export default function FaqSection() {
  return (
    <MobileCollapsible
      id="faq"
      title="Preguntas frecuentes"
      className="mx-auto w-full max-w-[1440px] px-3 py-6 md:px-6 md:py-12"
    >
      <dl className="divide-y divide-walnut/15 overflow-hidden rounded-xl border border-walnut/15 bg-cream/70 dark:divide-white/10 dark:border-white/10 dark:bg-card">
        {storeInfo.faq.map((item) => (
          <div key={item.q} className="px-4 py-4 md:px-6">
            <dt className="text-base font-medium text-walnut dark:text-white">{item.q}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-muted md:text-base dark:text-muted-foreground">
              {item.a}
            </dd>
          </div>
        ))}
      </dl>
    </MobileCollapsible>
  );
}
