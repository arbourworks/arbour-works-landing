import { SITE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";

/** The address as a Google Maps search, so the map opens on the office. */
const GOOGLE_MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.addressLines.join(", "))}`;

/** Where the studio is: the address, how to get there, and the neighbourhood as a model. */
export function Location() {
  return (
    <section className="page-grid mt-24 md:mt-40">
      <h2 className="col-span-full text-section md:col-span-4 md:row-start-1">Where we are</h2>
      <div className="col-span-full mt-6 md:col-span-4 md:row-start-2 md:self-end">
        <address className="text-intro not-italic">
          {SITE.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
        <p className="mt-4 text-muted">About 10 minutes on foot from South Yarra station, or 5 from Hawksburn.</p>
        <a
          href={GOOGLE_MAPS}
          target="_blank"
          rel="noreferrer"
          className="link-arrow mt-6 inline-flex items-center gap-1 text-label underline"
        >
          Open in Google Maps <span className="sr-only">(opens in a new tab)</span> <Arrow />
        </a>
      </div>
      <Plate scene="map" className="col-span-full mt-10 md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1 md:mt-0" />
      <div className="col-span-full mt-3 grid gap-1 text-label text-muted md:col-span-8 md:col-start-5 md:row-start-3">
        <p className="max-w-[60ch]">
          Looking north over South Yarra. Toorak Road runs along the top, Chapel Street down the middle,
          and the railway cuts across.
        </p>
        <p>
          Map data ©{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline">
            OpenStreetMap contributors
          </a>
        </p>
      </div>
    </section>
  );
}
