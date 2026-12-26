import type { PageCopy } from "@/content/page-copy";
import type { Speaker } from "@/content/types";

/** The labels around a speaker's details, edited under Pages → Speakers in Studio. */
export type SpeakerLabels = Pick<
  PageCopy<"speakersPage">,
  | "artistLabel"
  | "workingTitleLabel"
  | "pronunciationLabel"
  | "basedInLabel"
  | "funFactLabel"
  | "photoCreditLabel"
>;

/** The space before the dot never breaks, so no line starts with one. */
export const DOT = "\u00a0· ";

/**
 * "Artist" where it applies, the event, how to say the name, the pronouns and the home city, as one line under the
 * name rather than a table. Each part shows only when it is filled in Studio.
 */
export function SpeakerByline({ speaker, year, labels }: { speaker: Speaker; year?: number; labels: SpeakerLabels }) {
  const parts = [
    speaker.kind === "artist" && labels.artistLabel,
    year && `TEDxHarvardSquare ${year}`,
    speaker.pronunciation && `${labels.pronunciationLabel}: ${speaker.pronunciation}`,
    speaker.pronouns,
    speaker.basedIn && `${labels.basedInLabel} ${speaker.basedIn}`,
  ].filter(Boolean);
  return parts.length > 0 ? <p className="mt-3 text-small text-pretty text-muted">{parts.join(DOT)}</p> : null;
}

/**
 * What follows a bio: the fun fact as a line of its own, then the small print
 * (the employer's disclaimer and the photographer). Each shows only when it is
 * filled in Studio.
 */
export function SpeakerFacts({ speaker, labels }: { speaker: Speaker; labels: SpeakerLabels }) {
  const credit = speaker.photoCredit && `${labels.photoCreditLabel} ${speaker.photoCredit}`;
  return (
    <>
      {speaker.funFact ? (
        <p className="mt-10 max-w-2xl text-lead text-pretty text-ink-200">
          <span className="font-medium text-foreground">{`${labels.funFactLabel}: `}</span>
          {speaker.funFact}
        </p>
      ) : null}
      {speaker.disclaimer ? <p className="mt-6 max-w-2xl text-small text-muted">{speaker.disclaimer}</p> : null}
      {credit ? <p className="mt-6 text-small text-muted">{credit}</p> : null}
    </>
  );
}
