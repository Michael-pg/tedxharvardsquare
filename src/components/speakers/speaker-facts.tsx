import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PageCopy } from "@/content/page-copy";
import type { Speaker } from "@/content/types";

/** The labels around a speaker's details, edited under Pages → Speakers in Studio. */
export type SpeakerLabels = Pick<
  PageCopy<"speakersPage">,
  | "artistLabel"
  | "workingTitleLabel"
  | "basedInLabel"
  | "photoCreditLabel"
>;

/** The space before the dot never breaks, so no line starts with one. */
const DOT = "\u00a0· ";

/**
 * "Artist" where it applies, the year they spoke, the pronouns and the home
 * city, as one line under the name. Each part shows only when it is filled in Studio.
 */
export function SpeakerByline({ speaker, year, labels }: { speaker: Speaker; year?: number; labels: SpeakerLabels }) {
  const parts = [
    speaker.kind === "artist" && labels.artistLabel,
    year && String(year),
    speaker.pronouns,
    speaker.basedIn && `${labels.basedInLabel} ${speaker.basedIn}`,
  ].filter(Boolean);
  return parts.length > 0 ? <p className="mt-3 text-body text-pretty text-muted">{parts.join(DOT)}</p> : null;
}

/**
 * What follows a bio: the small print, the employer's disclaimer and the
 * photographer. Each shows only when it is
 * filled in Studio.
 */
export function SpeakerFacts({ speaker, labels }: { speaker: Speaker; labels: SpeakerLabels }) {
  const credit = speaker.photoCredit && `${labels.photoCreditLabel} ${speaker.photoCredit}`;
  return (
    <>
      {speaker.disclaimer ? <p className="mt-6 max-w-2xl text-small text-muted">{speaker.disclaimer}</p> : null}
      {credit ? <p className="mt-6 text-small text-muted">{credit}</p> : null}
    </>
  );
}

/**
 * Where to find the speaker, straight under their name: the first link is the
 * solid button, the rest are outlines, all the site's square shape.
 */
export function SpeakerLinks({ speaker, className }: { speaker: Speaker; className?: string }) {
  if (speaker.links.length === 0) return null;
  return (
    <ul aria-label={`Find ${speaker.name}`} className={cn("flex flex-wrap gap-2", className)}>
      {speaker.links.map((link, i) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-12 items-center gap-3 border px-4 text-body font-medium transition-colors duration-fast",
              i === 0
                ? "border-foreground bg-foreground text-background hover:border-brand hover:bg-brand hover:text-foreground"
                : "border-ink-500 hover:border-foreground",
            )}
          >
            {link.label}
            <ArrowUpRight aria-hidden className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A name set large on two lines: the first name, then the rest. */
export function StackedName({ name }: { name: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <>
      <span className="block">{first}</span> {rest.length > 0 && <span className="block">{rest.join(" ")}</span>}
    </>
  );
}
