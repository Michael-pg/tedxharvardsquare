"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import type { SpeakerWithTalk } from "@/content";
import { PrintedPortrait } from "./printed-portrait";

/**
 * Every portrait is the same size, so nobody looks more important than anyone
 * else; the rhythm comes from setting the second column lower. Two columns on
 * phones, three from `md`.
 */
export const SPEAKER_OFFSET =
  "max-md:even:mt-16 max-md:even:-mb-16 md:nth-[3n+2]:mt-32 md:nth-[3n+2]:-mb-32";

/**
 * A portrait, the name and the talk (or "Artist"): nothing else. The job title,
 * bio and links are one tap away: in the dialog where `onOpen` is given, on
 * the speaker's own page otherwise.
 */
export function SpeakerCard({
  speaker,
  artistLabel,
  onOpen,
}: {
  speaker: SpeakerWithTalk;
  artistLabel: string;
  onOpen?: (slug: string) => void;
}) {
  const line =
    speaker.kind === "artist"
      ? artistLabel
      : (speaker.talk?.title ?? speaker.title);
  return (
    <Link
      href={`/speakers/${speaker.slug}`}
      prefetch={false}
      onClick={(event) => {
        // Modified clicks (new tab, new window) follow the link.
        if (
          !onOpen ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        onOpen(speaker.slug);
      }}
      className="group block w-full text-left"
      aria-haspopup={onOpen ? "dialog" : undefined}
    >
      <div className="relative mb-4 md:mb-6">
        {speaker.headshot ? (
          <PrintedPortrait
            image={speaker.headshot}
            scatter={12}
            sizes="(min-width: 768px) 33vw, 50vw"
          />
        ) : (
          <div className="aspect-4/5 bg-ink-900" />
        )}
        {speaker.talk?.videoUrl ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-background/80 p-3 text-small text-foreground">
            <Play aria-hidden className="size-3 fill-current" />
            <span className="sr-only">Watch</span>
          </span>
        ) : null}
      </div>
      <div data-dot-clear>
        <h3 className="text-heading font-medium text-balance">
          {speaker.name}
        </h3>
        {line ? (
          <p className="mt-2 text-small text-pretty text-ink-300 transition-colors duration-fast group-hover:text-foreground md:text-body">
            {line}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
