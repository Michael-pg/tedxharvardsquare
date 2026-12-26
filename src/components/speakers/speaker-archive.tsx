"use client";

import { Reveal } from "@/components/motion/reveal";
import type { SpeakerWithTalk } from "@/content/types";
import type { SpeakerLabels } from "./speaker-facts";
import { SPEAKER_OFFSET, SpeakerCard } from "./speaker-card";
import { useSpeakerDialog } from "./speaker-dialog";

export type ArchiveEdition = {
  slug: string;
  number: number;
  year: number;
  theme?: string;
  /** The date as it should read, or the year when only that is known. */
  when: string;
  venue?: string;
  speakers: SpeakerWithTalk[];
  /** Performers are credited under the lineup rather than given a portrait. */
  performers: { name: string; credit?: string }[];
};

/**
 * The speaker archive: every edition on one page, newest first. Portraits
 * arrive as red halftone prints and develop into photographs
 * (`PrintedPortrait`). A click opens the shared dialog (`useSpeakerDialog`).
 */
export function SpeakerArchive({
  editions,
  alsoOnStageHeading,
  labels,
}: {
  editions: ArchiveEdition[];
  /** Above each edition's performers. */
  alsoOnStageHeading: string;
  /** Around each speaker's details. */
  labels: SpeakerLabels;
}) {
  const { open, dialog } = useSpeakerDialog({
    speakers: editions.flatMap((edition) => edition.speakers),
    labels,
    path: "/speakers",
    hashLinks: true,
  });

  return (
    <>
      {editions.map((edition) => (
        <EditionSection
          key={edition.slug}
          edition={edition}
          alsoOnStageHeading={alsoOnStageHeading}
          labels={labels}
          onOpen={open}
        />
      ))}

      {dialog}
    </>
  );
}

/**
 * One edition: its theme and year as one line, then the lineup.
 */
function EditionSection({
  edition,
  alsoOnStageHeading,
  labels,
  onOpen,
}: {
  edition: ArchiveEdition;
  alsoOnStageHeading: string;
  labels: SpeakerLabels;
  onOpen: (slug: string) => void;
}) {
  const titleId = `edition-${edition.number}`;
  return (
    <section aria-labelledby={titleId} className="pb-32 md:pb-56">
      <Reveal className="mb-12 md:mb-24">
        <h2
          id={titleId}
          data-dot-clear
          className="flex scroll-mt-32 flex-wrap items-baseline justify-between gap-x-6 text-statement font-medium"
        >
          <span>{edition.theme ?? `Edition ${edition.number}`}</span>
          <span className="text-muted">{edition.year}</span>
        </h2>
      </Reveal>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-12 pb-16 md:grid-cols-3 md:gap-y-24 md:pb-32">
        {edition.speakers.map((speaker) => (
          <li key={speaker.slug} className={SPEAKER_OFFSET}>
            <SpeakerCard speaker={speaker} artistLabel={labels.artistLabel} onOpen={onOpen} />
          </li>
        ))}
      </ul>

      {edition.performers.length > 0 ? (
        <Reveal className="mt-20 md:mt-32">
          <div data-dot-clear className="grid grid-cols-4 gap-x-6 gap-y-6 md:grid-cols-12">
            <h3 className="col-span-4 text-title font-medium">{alsoOnStageHeading}</h3>
            <ul className="col-span-4 flex flex-col gap-3 md:col-span-7 md:col-start-6">
              {edition.performers.map((performer) => (
                <li key={performer.name} className="text-lead">
                  <span className="font-medium">{performer.name}</span>
                  {performer.credit ? <span className="text-ink-300">{`, ${lowerFirst(performer.credit)}`}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      ) : null}
    </section>
  );
}

/** "Accompanied by …" reads as part of the sentence after a comma. */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
