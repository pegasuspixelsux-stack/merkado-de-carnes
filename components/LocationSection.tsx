import { Clock, MapPin, Navigation } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";

// Where to find the shop: address, region, hours and a map. The map is a keyless Google Maps
// embed, loaded lazily. Content lives in config/storeInfo.ts.
export default function LocationSection() {
  const { location, region, hours } = storeInfo;
  const query = location.address ? `${location.address}, ${location.mapQuery}` : location.mapQuery;
  const q = encodeURIComponent(query);

  return (
    <section
      id="location"
      aria-labelledby="location-title"
      className="mx-auto w-full max-w-[1440px] px-3 pb-6 md:px-6 md:pb-12"
    >
      <h2
        id="location-title"
        className="mb-3 text-2xl font-semibold tracking-tight text-walnut md:mb-6 md:text-3xl dark:text-white"
      >
        Ubicación
      </h2>

      <div className="grid gap-3 md:grid-cols-[2fr_3fr] md:gap-6">
        <div className="flex flex-col gap-4 rounded-xl border border-walnut/15 bg-cream/70 p-4 text-walnut md:p-6 dark:border-white/10 dark:bg-card dark:text-white">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-chestnut dark:text-accent" aria-hidden="true" />
            <address className="not-italic">
              {location.address && <span className="block font-medium">{location.address}</span>}
              <span className={location.address ? "text-muted dark:text-muted-foreground" : "font-medium"}>{region}</span>
            </address>
          </div>

          <div className="flex gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-chestnut dark:text-accent" aria-hidden="true" />
            <ul className="space-y-1 text-sm">
              {hours.map((h) => (
                <li key={h.days}>
                  <span className="block font-medium">{h.days}</span>
                  <span className="text-muted dark:text-muted-foreground">{h.times}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm leading-relaxed text-muted dark:text-muted-foreground">{location.note}</p>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Cómo llegar
          </a>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-walnut/15 bg-cream/70 md:aspect-auto md:min-h-80 dark:border-white/10 dark:bg-card">
          <iframe
            title={`Mapa: ${query}`}
            src={`https://www.google.com/maps?q=${q}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
