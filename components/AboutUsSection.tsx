import { storeInfo } from "@/config/storeInfo";
import PastaImage from "@/components/catalog/PastaImage";

// "Sobre nosotros": no boxes, two columns from md up. Left: the eyebrow, title, story and the
// highlights as plain text. Right: the photo. Phones stack them (text first). The header avatar and
// the footer's "Sobre nosotros" link point here (#about). Content lives in config/storeInfo.ts.
export default function AboutUsSection() {
  const { about } = storeInfo;

  return (
    <section id="about" aria-labelledby="about-title" className="mt-20 scroll-mt-20 md:mt-32">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16 lg:gap-24">
        <div>
          <p className="text-eyebrow uppercase text-secondary-label">Sobre nosotros</p>
          <h2 id="about-title" className="mt-0.5 text-card-title text-label text-balance md:text-large-title">
            {about.headline}
          </h2>
          <p className="mt-2 text-row-title font-semibold text-app-accent">{about.subheadline}</p>
          <p className="mt-4 font-serif text-[17px] leading-[26px] text-secondary-label">{about.body}</p>

          <ul className="mt-6 flex flex-col gap-4">
            {about.highlights.map((h) => (
              <li key={h.title}>
                <p className="text-row-title font-semibold text-label">{h.title}</p>
                <p className="font-serif text-row-subtitle text-secondary-label">{h.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <PastaImage
          key={about.imageUrl}
          url={about.imageUrl}
          alt={about.imageAlt}
          className="radius-card aspect-square w-full object-cover"
        />
      </div>
    </section>
  );
}
