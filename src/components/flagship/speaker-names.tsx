"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { SpeakerWithTalk } from "@/content";
import {
  SPEAKER_OFFSET,
  SpeakerCard,
  opensDialog,
} from "@/components/speakers/speaker-card";
import { useSpeakerDialog } from "@/components/speakers/speaker-dialog";
import type { SpeakerLabels } from "@/components/speakers/speaker-facts";
import { PORTRAIT_FOCUS, objectPosition } from "@/lib/object-position";
import { cn } from "@/lib/utils";

/**
 * This edition's lineup as a list of names set large, one per line. On
 * desktop, pointing at a name (or focusing it) lights it and shows the
 * portrait and title beside the list; the first speaker shows until then.
 * This is a teaser for the lineup: every face stays visible on /speakers.
 * On phones there is no hover, so the lineup is the Speakers page's own cards:
 * two columns, the second set lower. Either way a click opens the same dialog as
 * on Speakers, and closing it leaves the reader where they were.
 */
export function SpeakerNames({
  speakers,
  labels,
}: {
  speakers: SpeakerWithTalk[];
  labels: SpeakerLabels;
}) {
  const [active, setActive] = useState<string | null>(null);
  const { open, dialog } = useSpeakerDialog({ speakers, labels, path: "/flagship" });
  const shown = speakers.find((s) => s.slug === active) ?? speakers[0];

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-x-6 gap-y-12 md:hidden", speakers.length % 2 === 0 && "pb-16")}>
        {speakers.map((speaker) => (
          <li key={speaker.slug} className={SPEAKER_OFFSET}>
            <SpeakerCard speaker={speaker} artistLabel={labels.artistLabel} onOpen={open} />
          </li>
        ))}
      </ul>
      <div className="hidden grid-cols-12 gap-x-6 md:grid">
        <ul className="col-span-8" onPointerLeave={() => setActive(null)}>
          {speakers.map((speaker) => (
            <li key={speaker.slug}>
              <Link
                href={`/speakers/${speaker.slug}`}
                prefetch={false}
                aria-haspopup="dialog"
                onClick={opensDialog(speaker.slug, open)}
                onPointerEnter={() => setActive(speaker.slug)}
                onFocus={() => setActive(speaker.slug)}
                className="block py-1"
              >
                <span
                  className={cn(
                    "text-statement font-medium transition-colors duration-hover",
                    active === null || active === speaker.slug
                      ? "text-foreground"
                      : "text-muted",
                  )}
                >
                  {speaker.name}
                  {speaker.kind === "artist" && (
                    <span className="ml-3 text-small font-normal tracking-normal whitespace-nowrap text-muted">
                      {labels.artistLabel}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {shown && (
          <div aria-hidden className="col-span-3 col-start-10">
            <div className="sticky top-32 flex flex-col gap-4">
              <div className="relative aspect-4/5 overflow-hidden bg-ink-800">
                {shown.headshot && (
                  <Image
                    key={shown.slug}
                    src={shown.headshot.src}
                    alt=""
                    fill
                    sizes="25vw"
                    style={{ objectPosition: objectPosition(shown.headshot.focus, PORTRAIT_FOCUS) }}
                    className="object-cover"
                  />
                )}
              </div>
              <div>
                <p className="text-heading font-medium">{shown.name}</p>
                {shown.title && (
                  <p className="mt-1 text-small text-muted">{shown.title}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {dialog}
    </>
  );
}
