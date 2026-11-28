"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import HeroCard, { HeroFooterBand } from "@/components/ui/HeroCard";
import PillButton from "@/components/ui/PillButton";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/useCart";
import type { HeroConfig, Slide } from "@/types/hero";
import type { PastaItem } from "@/types/pasta";
import PastaImage from "./PastaImage";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

// One crossfading slide. A broken link hides itself so the card's colour shows instead.
function SlideImage({ slide, active, first }: { slide: Slide; active: boolean; first: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={slide.imageUrl}
      alt={active ? (slide.altText ?? "") : ""}
      aria-hidden={!active}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

// The homepage HeroCard: the admin's hero slides crossfading behind the eyebrow and title, and a
// footer band featuring one product with an "Agregar" pill.
export default function HomeHero({
  config,
  eyebrow,
  featured,
  onSelect,
}: {
  config: HeroConfig;
  eyebrow: string;
  featured?: PastaItem;
  onSelect: (item: PastaItem) => void;
}) {
  const cart = useCart();
  // The card is portrait, so the phone slides fit it best; the desktop set fills in when empty.
  const slides = config.mobileSlides.length ? config.mobileSlides : config.desktopSlides;
  const count = slides.length;

  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = count ? index % count : 0;
  const autoplaying = config.enableAutoplay && count > 1 && !reducedMotion && !paused;

  useEffect(() => {
    if (!autoplaying) return;
    const t = setTimeout(() => setIndex((current + 1) % count), config.autoplayIntervalMs);
    return () => clearTimeout(t);
  }, [autoplaying, current, count, config.autoplayIntervalMs]);

  const media = (
    <div className="absolute inset-0 bg-[var(--app-card)]">
      {slides.map((s, i) => (
        <SlideImage key={s.id} slide={s} active={i === current} first={i === 0} />
      ))}
      {config.overlayColorOpacity > 0 && (
        <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: config.overlayColor, opacity: config.overlayColorOpacity / 100 }} />
      )}
      {config.overlayDarkness > 0 && (
        <div aria-hidden="true" className="absolute inset-0 bg-black" style={{ opacity: config.overlayDarkness / 100 }} />
      )}
    </div>
  );

  return (
    <div className="relative">
      <HeroCard
        media={media}
        eyebrow={config.showTextOverlay ? eyebrow : undefined}
        title={config.showTextOverlay ? config.heading : undefined}
        titleId="hero-title"
        footer={
          featured && (
            <HeroFooterBand
              thumb={<PastaImage key={featured.imageUrl} url={featured.imageUrl} alt="" className="h-full w-full object-cover" />}
              title={featured.title}
              subtitle={`${formatPrice(featured.price)} / ${featured.unit}`}
              action={
                <PillButton variant="media" onClick={() => cart.addItem(featured, 1)} aria-label={`Agregar ${featured.title} al pedido`}>
                  Agregar
                </PillButton>
              }
              caption={`Precio por ${featured.unit}`}
            />
          )
        }
      />
      {/* Tapping the featured product's name opens its detail sheet. */}
      {featured && (
        <button
          type="button"
          onClick={() => onSelect(featured)}
          aria-label={`Ver ${featured.title}`}
          className="absolute bottom-0 left-0 h-[76px] w-[calc(100%-120px)]"
        />
      )}
      {!config.showTextOverlay && (
        <h2 id="hero-title" className="sr-only">
          {config.heading}
        </h2>
      )}
      {config.enableAutoplay && count > 1 && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Reanudar la presentación" : "Pausar la presentación"}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/30 text-on-media backdrop-blur-md"
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
