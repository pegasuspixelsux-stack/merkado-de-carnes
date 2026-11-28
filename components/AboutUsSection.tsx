import { storeInfo } from "@/config/storeInfo";
import { SectionHeader } from "@/components/ui/Typography";
import PastaImage from "@/components/catalog/PastaImage";

// "Sobre nosotros": a section header and one card with a full-bleed photo, the story, and the
// highlights as rows without boxes. The footer's "Sobre nosotros" link and the header avatar point
// here (#about). Content lives in config/storeInfo.ts.
export default function AboutUsSection() {
  const { about } = storeInfo;

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-16">
      <SectionHeader id="about-title">Sobre nosotros</SectionHeader>
      <article className="card-surface">
        <PastaImage key={about.imageUrl} url={about.imageUrl} alt={about.imageAlt} className="aspect-[16/10] w-full object-cover" />
        <div className="px-5 pt-5 pb-6">
          <p className="text-eyebrow uppercase text-secondary-label">{about.subheadline}</p>
          <h3 className="mt-0.5 text-card-title text-label text-balance">{about.headline}</h3>
          <p className="mt-3 text-row-subtitle text-secondary-label">{about.body}</p>

          <ul className="mt-5 flex flex-col gap-3">
            {about.highlights.map((h, i) => (
              <li key={h.title} className="flex items-center gap-3">
                <span className="radius-thumb grid h-12 w-12 shrink-0 place-items-center bg-pill text-[17px] font-bold text-app-accent tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-row-title text-label">{h.title}</p>
                  <p className="line-clamp-2 text-row-subtitle text-secondary-label">{h.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
