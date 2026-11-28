"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import HeroCard from "@/components/ui/HeroCard";
import type { HeroConfig, Slide } from "@/types/hero";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const WIDE = "(min-width: 768px)";
function subscribeWide(onChange: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

// One crossfading slide. A broken link hides itself so the card's colour shows instead.
function SlideImage({
  slide,
  active,
  first,
}: {
  slide: Slide;
  active: boolean;
  first: boolean;
}) {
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

// The homepage HeroCard: the admin's hero slides crossfading behind the eyebrow and title.
export default function HomeHero({
  config,
  eyebrow,
}: {
  config: HeroConfig;
  eyebrow: string;
}) {
  // Phones get the portrait card and the phone slides; from md up the card is a 2:1 banner and
  // uses the desktop slides. Either set fills in when the other is empty. Until the width is known
  // (server render) no slide is requested, so a phone never downloads the desktop photo first.
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => null);
  const preferred = wide ? config.desktopSlides : config.mobileSlides;
  const fallback = wide ? config.mobileSlides : config.desktopSlides;
  const slides = wide === null ? [] : preferred.length ? preferred : fallback;
  const count = slides.length;

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = count ? index % count : 0;
  const autoplaying =
    config.enableAutoplay && count > 1 && !reducedMotion && !paused;

  useEffect(() => {
    if (!autoplaying) return;
    const t = setTimeout(
      () => setIndex((current + 1) % count),
      config.autoplayIntervalMs,
    );
    return () => clearTimeout(t);
  }, [autoplaying, current, count, config.autoplayIntervalMs]);

  const media = (
    <div className="absolute inset-0 bg-[var(--app-card)]">
      {slides.map((s, i) => (
        <SlideImage
          key={s.id}
          slide={s}
          active={i === current}
          first={i === 0}
        />
      ))}
      {config.overlayColorOpacity > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundColor: config.overlayColor,
            opacity: config.overlayColorOpacity / 100,
          }}
        />
      )}
      {config.overlayDarkness > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black"
          style={{ opacity: config.overlayDarkness / 100 }}
        />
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
      />
      {!config.showTextOverlay && (
        <h2 id="hero-title" className="sr-only">
          {config.heading}
        </h2>
      )}
      {config.enableAutoplay && count > 1 && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={
            paused ? "Reanudar la presentación" : "Pausar la presentación"
          }
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/30 text-on-media backdrop-blur-md"
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
