"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { gsap, timing } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { youTubeId } from "@/lib/youtube";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import type { SpeakerWithTalk } from "@/content/types";
import { objectPosition } from "@/lib/object-position";
import { cn } from "@/lib/utils";
import { DOT, SpeakerByline, SpeakerFacts, type SpeakerLabels } from "./speaker-facts";
import { PrintedPortrait } from "./printed-portrait";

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

const ARCHIVE_PATH = "/speakers";
const speakerPath = (slug: string) => `${ARCHIVE_PATH}/${slug}`;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The speaker archive: every edition on one page, newest first. Each edition
 * opens on its number, drawn by the page's dot field, and its lineup runs down
 * the page as large and small portraits, which arrive as red halftone prints
 * and develop into photographs (`PrintedPortrait`).
 *
 * Each speaker is a real link to their own page (`/speakers/[slug]`), which is
 * what crawlers, new tabs and shared links get. A plain click opens the dialog
 * instead, for quick browsing, and pushes the page's URL: the address bar is
 * always shareable, a reload lands on the full page, and Back closes the
 * dialog. Old `#slug` links still open the dialog. Inside it, the arrows (and
 * ← → keys) step through the whole archive without closing.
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
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  /** Whether opening the dialog added a history entry that closing should undo. */
  const pushed = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const all = editions.flatMap((edition) => edition.speakers);
  const index = all.findIndex((speaker) => speaker.slug === openSlug);
  const open = index >= 0 ? all[index] : null;
  const prev = index > 0 ? all[index - 1] : null;
  const next = index >= 0 && index < all.length - 1 ? all[index + 1] : null;

  const openSpeaker = useCallback(
    (slug: string, { push }: { push: boolean }) => {
      if (!all.some((s) => s.slug === slug)) return;
      setOpenSlug(slug);
      if (push) {
        history.pushState(null, "", speakerPath(slug));
        pushed.current = true;
      } else {
        history.replaceState(null, "", speakerPath(slug));
      }
    },
    [all],
  );

  /** Clears the open speaker and puts the archive's URL back. Safe to call more than once. */
  const handleClosed = useCallback(() => {
    setOpenSlug(null);
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else if (location.pathname !== ARCHIVE_PATH || location.hash) {
      history.replaceState(null, "", ARCHIVE_PATH + location.search);
    }
  }, []);

  // The dialog's `close` event is queued as a task, which browsers throttle in
  // background tabs — so explicit closes clean up directly rather than waiting.
  // Escape still arrives through `onClose`.
  const closeSpeaker = useCallback(() => {
    dialog.current?.close();
    handleClosed();
  }, [handleClosed]);

  // Old deep links: /speakers#jeff-harmon opens straight into that speaker.
  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(location.hash.slice(1));
      if (slug) openSpeaker(slug, { push: false });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
    // Runs once on mount; `openSpeaker` is stable enough for the hash listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Back while the dialog is open has already left the speaker's URL, so the
  // dialog just closes, without touching history again.
  useEffect(() => {
    const onPopState = () => {
      if (location.pathname !== ARCHIVE_PATH) return;
      pushed.current = false;
      dialog.current?.close();
      setOpenSlug(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // ← → step through the archive while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.key === "ArrowLeft" ? prev : event.key === "ArrowRight" ? next : null;
      if (!target) return;
      event.preventDefault();
      openSpeaker(target.slug, { push: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, prev, next, openSpeaker]);

  // Show the dialog once its content has rendered, then animate it in.
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element || element.open) return;
    element.showModal();
    if (!reducedMotion && panel.current) {
      // Phones get a full-screen sheet that slides up; larger screens a panel
      // that rises a little.
      const sheet = !window.matchMedia("(min-width: 768px)").matches;
      gsap.fromTo(
        panel.current,
        sheet ? { yPercent: 100 } : { autoAlpha: 0, y: 24 },
        {
          ...(sheet ? { yPercent: 0 } : { autoAlpha: 1, y: 0 }),
          duration: timing.duration.base,
          ease: timing.ease.expo,
          clearProps: "transform",
        },
      );
    }
  }, [open, reducedMotion]);

  // Stepping to another speaker: start their text at the top, and fade it in.
  useEffect(() => {
    const element = column.current;
    if (!openSlug || !element || !dialog.current?.open) return;
    element.scrollTop = 0;
    if (!reducedMotion) {
      gsap.fromTo(element, { autoAlpha: 0 }, { autoAlpha: 1, duration: timing.duration.fast });
    }
  }, [openSlug, reducedMotion]);

  const videoId = youTubeId(open?.talk?.videoUrl);
  const role = open?.title ?? (open?.kind === "artist" ? labels.artistLabel : undefined);

  return (
    <>
      {editions.map((edition) => (
        <EditionSection
          key={edition.slug}
          edition={edition}
          alsoOnStageHeading={alsoOnStageHeading}
          labels={labels}
          onOpen={(slug) => openSpeaker(slug, { push: true })}
        />
      ))}

      <dialog
        ref={dialog}
        onClose={handleClosed}
        // Escape fires `cancel` synchronously, ahead of the queued `close`.
        onCancel={handleClosed}
        // Clicking the backdrop (the dialog element itself, outside the panel) closes it.
        onClick={(event) => {
          if (event.target === dialog.current) closeSpeaker();
        }}
        aria-labelledby="speaker-dialog-name"
        className={[
          // Full-screen sheet on phones; from md up, a panel of one fixed size
          // centred in the viewport, so every speaker opens into the same frame.
          "m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-foreground",
          "open:flex md:items-center md:justify-center md:p-8",
          "backdrop:bg-ink-950/85 backdrop:backdrop-blur-sm",
        ].join(" ")}
      >
        {open ? (
          <div
            ref={panel}
            className="relative flex size-full flex-col bg-ink-900 md:max-h-dialog md:max-w-5xl md:flex-row md:border md:border-rule"
          >
            <button
              type="button"
              onClick={closeSpeaker}
              // Backed, so it reads over the portrait where they meet.
              className="absolute top-4 right-4 z-10 inline-flex size-10 items-center justify-center rounded-full border border-rule bg-ink-900/80 text-ink-200 backdrop-blur-md transition-colors hover:border-foreground hover:text-foreground"
              aria-label="Close"
            >
              <X aria-hidden className="size-4" />
            </button>

            {/* Desktop: the portrait fills the panel's left side and never scrolls. */}
            {open.headshot ? (
              <div className="relative hidden bg-ink-800 md:block md:w-2/5 md:shrink-0">
                <Image
                  key={open.slug}
                  src={open.headshot.src}
                  alt={open.headshot.alt}
                  fill
                  sizes="40vw"
                  style={{ objectPosition: objectPosition(open.headshot) }}
                  className="object-cover"
                />
              </div>
            ) : null}

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              {/* The only thing that scrolls; it never hands the scroll on to the page. */}
              <div ref={column} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-12 md:px-12 md:pt-12">
                {open.headshot ? (
                  <div className="relative -mx-6 mb-8 aspect-4/5 overflow-hidden bg-ink-800 md:hidden">
                    <Image
                      key={open.slug}
                      src={open.headshot.src}
                      alt={open.headshot.alt}
                      fill
                      sizes="100vw"
                      style={{ objectPosition: objectPosition(open.headshot) }}
                      className="object-cover"
                    />
                  </div>
                ) : null}

                <h2 id="speaker-dialog-name" className="text-display text-balance md:pr-12 md:text-title font-medium text-balance">
                  {open.name}
                </h2>
                {role ? <p className="mt-3 text-lead text-pretty text-ink-300">{role}</p> : null}
                <SpeakerByline speaker={open} year={open.editionYear} labels={labels} />
                {open.talk ? (
                  <h3 className="mt-10 border-t border-rule pt-8 text-title font-medium text-balance">
                    {open.talk.title}
                    {open.talk.workingTitle ? (
                      <span className="ml-3 text-small font-normal tracking-normal whitespace-nowrap text-muted">
                        {labels.workingTitleLabel}
                      </span>
                    ) : null}
                  </h3>
                ) : null}
                {open.talk?.premise ? <p className="mt-4 text-lead text-ink-300">{open.talk.premise}</p> : null}

                {videoId ? (
                  <YouTubeEmbed
                    key={videoId}
                    videoId={videoId}
                    title={`${open.name}: ${open.talk?.title ?? "TEDxHarvardSquare talk"}`}
                    className="mt-8 bg-ink-950"
                  />
                ) : null}

                {open.bio ? (
                  <p className="mt-8 text-body text-ink-200 whitespace-pre-line">{open.bio}</p>
                ) : null}
                <SpeakerFacts speaker={open} labels={labels} />

                {open.links.length > 0 ? (
                  <ul className="mt-8 flex flex-wrap gap-3">
                    {open.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-rule px-4 py-2 text-small transition-colors hover:border-foreground"
                        >
                          {link.label}
                          <ArrowUpRight aria-hidden className="size-4" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {/* Pinned under the text: step through the archive without closing. */}
              <nav aria-label="More speakers" className="flex shrink-0 items-stretch border-t border-rule">
                <StepButton speaker={prev} direction="prev" onStep={(slug) => openSpeaker(slug, { push: false })} />
                <p className="flex items-center border-x border-rule px-4 text-small text-muted tabular-nums" aria-live="polite">
                  {`${index + 1} / ${all.length}`}
                </p>
                <StepButton speaker={next} direction="next" onStep={(slug) => openSpeaker(slug, { push: false })} />
              </nav>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

/** Bands knocked out of line in the large portraits' print, in px. */
const LEAD_SCATTER = 20;

/**
 * Where each speaker sits: sets of three, one large portrait and two small,
 * the large one changing sides from set to set. On phones the large one runs
 * to the screen's edges and the small two sit side by side, the second lower.
 */
const placement = (index: number, count: number) => {
  const set = Math.floor(index / 3);
  const slot = index % 3;
  const leadLast = set % 2 === 1;
  // A single speaker left over always gets the large portrait.
  const alone = index === count - 1 && slot === 0;
  const lead = alone || slot === (leadLast ? 2 : 0);
  if (lead) return { lead, className: alone && leadLast ? "md:col-start-7" : "" };
  const second = slot === (leadLast ? 1 : 2);
  return { lead, className: second ? "mt-16 md:mt-64" : "md:mt-24" };
};

/**
 * One edition. Its number is drawn by the dot field, a dot at a time as it
 * scrolls in; beside it, the theme and one line of facts; then the lineup.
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
  const talks = edition.speakers.filter((s) => s.kind === "speaker" && s.talk).length;
  const titleId = `edition-${edition.number}`;
  return (
    <section aria-labelledby={titleId} className="pb-32 md:pb-56">
      <header className="mb-16 grid grid-cols-4 items-end gap-x-6 gap-y-8 md:mb-32 md:grid-cols-12">
        {/* The field draws this number; the text itself is invisible. */}
        <p
          aria-hidden
          data-dot-glyph
          className="col-span-4 -ml-2 text-numeral font-medium text-transparent tabular-nums select-none md:col-span-7"
        >
          {pad(edition.number)}
        </p>
        <Reveal className="col-span-4 md:col-span-5 md:col-start-8 md:pb-6">
          <div data-dot-clear>
            <h2 id={titleId} className="scroll-mt-32 text-title font-medium text-balance">
              {edition.theme ? `Edition ${edition.number}: ${edition.theme}` : `Edition ${edition.number}`}
            </h2>
            <p className="mt-4 text-lead text-pretty text-ink-300">
              {[edition.when, edition.venue, talks > 0 && `${talks} talks`].filter(Boolean).join(DOT)}
            </p>
          </div>
        </Reveal>
      </header>

      <ul className="grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-12 md:gap-y-32">
        {edition.speakers.map((speaker, i) => {
          const { lead, className } = placement(i, edition.speakers.length);
          return (
            <li key={speaker.slug} className={cn(lead ? "col-span-2 md:col-span-6" : "md:col-span-3", className)}>
              <SpeakerCard speaker={speaker} lead={lead} artistLabel={labels.artistLabel} onOpen={onOpen} />
            </li>
          );
        })}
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

/**
 * A portrait, the name and the talk: nothing else. The job title, bio and links
 * are one tap away.
 */
function SpeakerCard({
  speaker,
  lead,
  artistLabel,
  onOpen,
}: {
  speaker: SpeakerWithTalk;
  /** The large portrait of its set, with larger type. */
  lead: boolean;
  artistLabel: string;
  onOpen: (slug: string) => void;
}) {
  const line = speaker.talk?.title ?? speaker.title;
  return (
    <Link
      href={speakerPath(speaker.slug)}
      prefetch={false}
      onClick={(event) => {
        // Modified clicks (new tab, new window) follow the link.
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpen(speaker.slug);
      }}
      className="group block w-full text-left"
      aria-haspopup="dialog"
    >
      <div className={cn("relative mb-4 md:mb-6", lead && "-mx-6 md:mx-0")}>
        {speaker.headshot ? (
          <PrintedPortrait
            image={speaker.headshot}
            scatter={lead ? LEAD_SCATTER : 0}
            sizes={lead ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
          />
        ) : (
          <div className="aspect-4/5 bg-ink-900" />
        )}
        {speaker.talk?.videoUrl ? (
          <span
            className={cn(
              "absolute bottom-3 inline-flex items-center gap-2 rounded-full bg-background/80 p-3 text-small text-foreground",
              lead ? "left-6 px-4 py-2 md:left-4" : "left-3",
            )}
          >
            <Play aria-hidden className="size-3 fill-current" />
            <span className={lead ? undefined : "sr-only"}>Watch</span>
          </span>
        ) : null}
      </div>
      <div data-dot-clear>
        <h3 className={cn("font-medium text-balance", lead ? "text-title" : "text-heading")}>{speaker.name}</h3>
        {line ? (
          <p
            className={cn(
              "mt-2 text-pretty text-ink-300 transition-colors duration-fast group-hover:text-foreground",
              lead ? "max-w-xl text-lead" : "text-small md:text-body",
            )}
          >
            {speaker.kind === "artist" ? `${artistLabel}: ${line}` : line}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

function StepButton({
  speaker,
  direction,
  onStep,
}: {
  speaker: SpeakerWithTalk | null;
  direction: "prev" | "next";
  onStep: (slug: string) => void;
}) {
  const Arrow = direction === "prev" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      disabled={!speaker}
      onClick={() => speaker && onStep(speaker.slug)}
      aria-label={speaker ? `${direction === "prev" ? "Previous" : "Next"}: ${speaker.name}` : undefined}
      className={[
        "group flex min-w-0 flex-1 items-center gap-3 px-6 py-4 text-small text-ink-300 transition-colors duration-fast",
        "hover:text-foreground disabled:pointer-events-none disabled:opacity-30",
        direction === "next" ? "flex-row-reverse text-right" : "",
      ].join(" ")}
    >
      <Arrow
        aria-hidden
        className={`size-4 shrink-0 transition-transform duration-fast ${direction === "prev" ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`}
      />
      <span className="truncate">{speaker ? speaker.name : direction === "prev" ? "Previous" : "Next"}</span>
    </button>
  );
}
