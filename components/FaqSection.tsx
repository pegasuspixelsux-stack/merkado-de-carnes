import { storeInfo } from "@/config/storeInfo";
import MobileCollapsible from "@/components/MobileCollapsible";

// Frequently asked questions: a section header and one card. Like the list cards, the questions
// have no boxes or dividers, only space between them. On phones the section collapses behind its
// heading. Content lives in config/storeInfo.ts.
export default function FaqSection() {
  return (
    <MobileCollapsible id="faq" title="Preguntas frecuentes">
      <dl className="card-surface flex flex-col gap-5 px-5 pt-5 pb-6">
        {storeInfo.faq.map((item) => (
          <div key={item.q}>
            <dt className="text-row-title font-semibold text-label">{item.q}</dt>
            <dd className="mt-1 font-serif text-[17px] leading-[23px] text-secondary-label">{item.a}</dd>
          </div>
        ))}
      </dl>
    </MobileCollapsible>
  );
}
