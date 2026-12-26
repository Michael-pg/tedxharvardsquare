import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { VenueBackdrop } from "./venue-backdrop";
import type { Image as ImageContent, Venue as VenueContent } from "@/content";

/**
 * The venue, full bleed, with the date and venue name set huge over it: the
 * second time the date appears, and the big one. The photo arrives as a
 * red print and develops into colour (see `VenueBackdrop`). Opposite: the
 * address, how to get there and a Maps link, then the ticket ask, since this
 * is where someone decides to come. Tickets is the only button; Maps and
 * Questions are text links, so nothing competes with it. Below `lg` the photo
 * sits above the text, uncropped, instead of behind it. Without a photo it is the same type on
 * black.
 */
export function Venue({
  venue,
  image,
  day,
  notes,
  mapsLabel,
  ask,
}: {
  venue: VenueContent;
  image?: ImageContent;
  /** The date without the year, e.g. "February 20". */
  day?: string;
  notes: string[];
  mapsLabel: string;
  /** Tickets: set under the address. */
  ask?: ReactNode;
}) {
  const address = [venue.addressLine, `${venue.city}, ${venue.state}`].filter(Boolean).join(", ");
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name}, ${address}`)}`;

  return (
    <section
      data-dot-scene="rest"
      aria-labelledby="venue-title"
      className="relative isolate flex flex-col justify-end overflow-hidden pb-12 md:pb-16 lg:min-h-svh lg:pt-40"
    >
      {image && (
        <>
          <VenueBackdrop image={image} />
          {/* Darkens the lower edge so the type reads; the room stays bright above. */}
          <div aria-hidden className="absolute inset-0 -z-10 hidden bg-linear-to-t from-ink-950/90 via-ink-950/40 to-transparent lg:block" />
        </>
      )}

      <div className="grid grid-cols-4 items-start gap-x-6 gap-y-6 px-6 pt-10 lg:items-end md:grid-cols-12 md:gap-y-10 lg:pt-0">
        <Reveal as="h2" className="col-span-4 text-statement font-medium md:col-span-8">
          <span id="venue-title">
            {day && <span className="block">{day}</span>}
            <span className="block">{venue.name}</span>
          </span>
        </Reveal>
        <Reveal className="col-span-4 flex flex-col items-start gap-6 md:col-span-4 md:col-start-9">
          <div className="flex max-w-md flex-col items-start gap-2">
            <p className="text-lead">{address}</p>
            {notes.map((note, i) => (
              <p key={i} className="text-body text-ink-200">
                {note}
              </p>
            ))}
            <TextLink href={maps}>{mapsLabel}</TextLink>
          </div>
          {ask && <div className="mt-2 flex w-full flex-col items-start gap-6">{ask}</div>}
        </Reveal>
      </div>
    </section>
  );
}
