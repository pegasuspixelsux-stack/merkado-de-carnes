"use client";

import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { storeInfo } from "@/config/storeInfo";
import { useSettings } from "@/hooks/useSettings";
import MobileCollapsible from "@/components/MobileCollapsible";

// Where to find the shop. From md up, two columns with no boxes around the details: on the left the
// "Ubicación" title, then address, phone, email, hours and a directions
// button; the map on the right. Phones: the section collapses behind its heading, map on top and details below. The map
// is a keyless Google Maps embed, loaded lazily. Content lives in config/storeInfo.ts.
export default function LocationSection() {
  const { location, region, hours, contact } = storeInfo;
  const { settings } = useSettings();
  const query = location.address ? `${location.address}, ${location.mapQuery}` : location.mapQuery;
  const q = encodeURIComponent(query);

  const phoneDigits = (contact.phone || settings.whatsappNumber).replace(/\D/g, "");
  const phoneLabel = contact.phone || (phoneDigits ? `+${phoneDigits}` : "");

  const row = "flex gap-3";
  const icon = "radius-thumb grid h-11 w-11 shrink-0 place-items-center bg-pill text-pill-text";

  return (
    <MobileCollapsible id="location" title="Ubicación" desktopTitleInside>
      <div className="grid gap-8 md:mt-32 md:grid-cols-2 md:items-center md:gap-16 lg:gap-24">
        <div className="card-surface relative aspect-[4/3] md:order-2">
          <iframe
            title={`Mapa: ${query}`}
            src={`https://www.google.com/maps?q=${q}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>

        <div>
          <p aria-hidden="true" className="hidden text-large-title text-label md:block">
            Ubicación
          </p>
          <p className="mt-1 hidden font-serif text-[17px] leading-[24px] text-secondary-label md:block">{location.note}</p>

          <ul className="flex flex-col gap-4 md:mt-6">
            <li className={row}>
              <span className={icon}>
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <address className="not-italic">
                <span className="block text-eyebrow uppercase text-secondary-label">Dirección</span>
                <span className="text-row-title text-label">{location.address || region}</span>
                {location.address && <span className="block text-row-subtitle text-secondary-label">{region}</span>}
              </address>
            </li>
            {phoneDigits && (
              <li className={row}>
                <span className={icon}>
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-eyebrow uppercase text-secondary-label">Teléfono</span>
                  <a href={`tel:+${phoneDigits}`} className="text-row-title text-label hover:text-app-accent">
                    {phoneLabel}
                  </a>
                </span>
              </li>
            )}
            {contact.email && (
              <li className={row}>
                <span className={icon}>
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-eyebrow uppercase text-secondary-label">Email</span>
                  <a href={`mailto:${contact.email}`} className="break-all text-row-title text-label hover:text-app-accent">
                    {contact.email}
                  </a>
                </span>
              </li>
            )}
            <li className={row}>
              <span className={icon}>
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-eyebrow uppercase text-secondary-label">Horarios</span>
                {hours.map((h) => (
                  <span key={h.days} className="block text-row-subtitle text-label">
                    <span className="font-semibold">{h.days}:</span> <span className="text-secondary-label">{h.times}</span>
                  </span>
                ))}
              </span>
            </li>
          </ul>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="press mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-app-accent px-5 text-[16px] font-semibold text-on-media"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Cómo llegar
          </a>
        </div>
      </div>
    </MobileCollapsible>
  );
}
