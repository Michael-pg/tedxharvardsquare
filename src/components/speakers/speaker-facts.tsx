import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PageCopy } from "@/content/page-copy";
import type { Speaker, SpeakerWithTalk } from "@/content/types";

/** The labels around a speaker's details, edited under Pages → Speakers in Studio. */
export type SpeakerLabels = Pick<
  PageCopy<"speakersPage">,
  | "artistLabel"
  | "workingTitleLabel"
  | "photoCreditLabel"
>;

/**
 * The year they spoke, "Artist" where it applies, and the talk's first topic,
 * as small tags in the corner of the portrait, so nothing but the job title
 * sits between the name and the links. Goes inside a `relative` portrait.
 */
export function SpeakerTags({
  speaker,
  labels,
  className,
}: {
  speaker: SpeakerWithTalk;
  labels: SpeakerLabels;
  className?: string;
}) {
  const tags = [
    speaker.editionYear && String(speaker.editionYear),
    speaker.kind === "artist" && labels.artistLabel,
    speaker.talk?.topics?.[0],
  ].filter((tag): tag is string => Boolean(tag));
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Details" className={cn("absolute bottom-4 left-6 flex flex-wrap gap-2 md:left-4", className)}>
      {tags.map((tag) => (
        <li key={tag} className="bg-ink-950/80 px-3 py-1 text-small text-foreground backdrop-blur-sm">
          {tag}
        </li>
      ))}
    </ul>
  );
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
              "inline-flex h-12 items-center gap-3 border px-4 text-body font-medium transition-colors duration-hover",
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

/**
 * A name set large: one line when it fits, otherwise broken between names. A
 * hyphenated surname stays whole unless it is wider than the column.
 */
export function SpeakerName({ name }: { name: string }) {
  return name.split(" ").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="inline-block max-w-full">{part}</span>
    </Fragment>
  ));
}
