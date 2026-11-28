import { Clock, MapPin } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";
import MobileCollapsible from "@/components/MobileCollapsible";

// Where to find the shop: a map card, then a card with the address, hours and directions. Collapses
// behind its heading on phones. The map is a keyless Google Maps embed, loaded lazily. Content
// lives in config/storeInfo.ts.
export default function LocationSection() {
  const { location, region, hours } = storeInfo;
  const query = location.address ? `${location.address}, ${location.mapQuery}` : location.mapQuery;
  const q = encodeURIComponent(query);

  return (
    <MobileCollapsible id="location" title="Ubicación">
      {/* Phones: map on top, details below. From md up: details left, map right. */}
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <div className="card-surface relative aspect-[4/3] md:order-2 md:aspect-auto md:min-h-80">
          <iframe
            title={`Mapa: ${query}`}
            src={`https://www.google.com/maps?q=${q}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>

        <div className="card-surface flex flex-col gap-4 px-5 pt-5 pb-6 md:order-1 md:justify-center">
          <div className="flex items-center gap-3">
            <span className="radius-thumb grid h-12 w-12 shrink-0 place-items-center bg-pill text-app-accent">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </span>
            <address className="min-w-0 flex-1 not-italic">
              <span className="block text-row-title text-label">{location.address || region}</span>
              <span className="block text-row-subtitle text-secondary-label">{location.address ? region : location.note}</span>
            </address>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${q}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[30px] min-w-[72px] shrink-0 items-center justify-center rounded-full bg-pill px-4 text-button text-app-accent transition-opacity active:opacity-60"
            >
              Ir
            </a>
          </div>

          <div className="flex gap-3">
            <span className="radius-thumb grid h-12 w-12 shrink-0 place-items-center bg-pill text-app-accent">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </span>
            <ul className="min-w-0 flex-1 self-center">
              {hours.map((h) => (
                <li key={h.days}>
                  <span className="text-row-title text-label">{h.days}</span>
                  <span className="block text-row-subtitle text-secondary-label">{h.times}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </MobileCollapsible>
  );
}
