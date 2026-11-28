"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MessageCircle, Pause, Play, Star } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";
import { useSettings } from "@/hooks/useSettings";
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

// The homepage hero. Phones: a portrait card with the slides behind the eyebrow and title.
// Tablet and desktop: two columns, text and buttons on the left, a large square image on the right.
export default function HomeHero({
  config,
  eyebrow,
}: {
  config: HeroConfig;
  eyebrow: string;
}) {
  // Phones use the phone slides; from md up the desktop slides. Either set fills in when the other is empty. Until the width is known
  // (server render) no slide is requested, so a phone never downloads the desktop photo first.
  const { settings } = useSettings();
  const wide = useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE).matches,
    () => null,
  );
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

  const pauseButton = (
    <>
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
    </>
  );

  // One design at every size: the slides as a full background with the text box on top (eyebrow
  // pill, heading, supporting text, two buttons, Google rating) over a dark gradient so the white
  // text stays readable.
  // - Phones: portrait 4:5, text at the bottom, gradient rising from the bottom.
  // - Tablet and desktop: 3:1 banner, text in the left half, gradient from the left.
  const whatsapp = settings.whatsappNumber.replace(/\D/g, "");
  return (
    <section
      aria-labelledby="hero-title"
      className="card-surface relative isolate aspect-[4/5] w-full md:aspect-[3/1] md:min-h-[340px]"
    >
      <div className="absolute inset-0 -z-10 bg-[var(--app-card)]">
        {slides.map((s, i) => (
          <SlideImage key={s.id} slide={s} active={i === current} first={i === 0} />
        ))}
      </div>
      {/* Gradient: bottom-up on phones, left-to-right from md up. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent md:bg-gradient-to-r md:from-black/80 md:via-black/50"
      />

      <div className="grid h-full md:grid-cols-2">
        <div className="flex flex-col justify-end px-5 pb-6 text-on-media md:justify-center md:px-[clamp(24px,4vw,64px)] md:py-6">
          {eyebrow && (
            <span className="mb-3 self-start rounded-full bg-white/20 px-3 py-1 text-eyebrow uppercase backdrop-blur-md">
              {eyebrow}
            </span>
          )}
          <h2
            id="hero-title"
            className="text-balance text-[clamp(30px,3.4vw,52px)] font-bold leading-[1.05] tracking-[-0.02em]"
          >
            {config.heading}
          </h2>
          {config.subtext && (
            <p className="mt-3 line-clamp-3 max-w-[46ch] font-serif text-[clamp(16px,1.3vw,19px)] leading-snug text-white/85">
              {config.subtext}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2.5 md:gap-3">
            <a
              href="#catalog"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="press inline-flex h-11 items-center rounded-full bg-app-accent px-5 text-[16px] font-semibold text-on-media lg:h-12 lg:px-6 lg:text-[17px]"
            >
              Ver cortes
            </a>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex h-11 items-center gap-2 rounded-full bg-white/20 px-5 text-[16px] font-semibold text-on-media backdrop-blur-md lg:h-12 lg:px-6 lg:text-[17px]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Pedir por WhatsApp
              </a>
            )}
          </div>
          <GoogleRating onMedia />
        </div>
      </div>
      {pauseButton}
    </section>
  );
}

// "★★★★★ 4.8 · 120 reseñas en Google", from config/storeInfo.ts. Hidden until a real rating is
// set there, so the page never shows made-up numbers.
function GoogleRating({ onMedia = false }: { onMedia?: boolean }) {
  const { rating, count, url } = storeInfo.googleReviews;
  if (!(rating > 0)) return null;
  const label = `${rating.toLocaleString("es-UY", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} de 5 en Google${
    count ? `, ${count} reseñas` : ""
  }`;
  const body = (
    <>
      <span aria-hidden="true" className="flex">
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, rating - i));
          return (
            <span key={i} className="relative h-5 w-5">
              <Star
                className="absolute inset-0 h-5 w-5 text-[#ecab13]/30"
                fill="currentColor"
                strokeWidth={0}
              />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star
                  className="h-5 w-5 text-[#ecab13]"
                  fill="currentColor"
                  strokeWidth={0}
                />
              </span>
            </span>
          );
        })}
      </span>
      <span
        aria-hidden="true"
        className={`text-[15px] ${onMedia ? "text-white/85" : "text-secondary-label"}`}
      >
        <span
          className={`font-semibold ${onMedia ? "text-white" : "text-label"}`}
        >
          {rating.toLocaleString("es-UY", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}
        </span>
        {count ? ` · ${count} reseñas en Google` : " en Google"}
      </span>
      <span className="sr-only">{label}</span>
    </>
  );
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-5 inline-flex items-center gap-2 self-start hover:underline"
    >
      {body}
    </a>
  ) : (
    <p className="mt-5 flex items-center gap-2">{body}</p>
  );
}
