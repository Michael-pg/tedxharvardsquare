"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, timing } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { youTubeId } from "@/lib/youtube";
import { YouTubeEmbed } from "@/components/ui/youtube-embed";
import type { Image as ImageContent, SpeakerWithTalk } from "@/content/types";
import { PORTRAIT_FOCUS, objectPosition } from "@/lib/object-position";
import { SpeakerFacts, SpeakerLinks, SpeakerName, SpeakerTags, type SpeakerLabels } from "./speaker-facts";

const speakerPath = (slug: string) => `/speakers/${slug}`;

/**
 * The speaker dialog, the same wherever a lineup is shown (Speakers, Flagship).
 *
 * Each speaker is a real link to their own page (`/speakers/[slug]`), which is
 * what crawlers, new tabs and shared links get. A plain click opens the dialog
 * over the page instead and pushes the speaker's URL: the address bar is always
 * shareable, a reload lands on the full page, and closing or Back returns to
 * `path`, the page the dialog was opened from, where the reader left it. Inside,
 * the arrows (and ← → keys) step through `speakers` without closing.
 *
 * Returns `open`, for a card's click, and `dialog`, to render once.
 */
export function useSpeakerDialog({
  speakers,
  labels,
  path,
  hashLinks = false,
}: {
  speakers: SpeakerWithTalk[];
  labels: SpeakerLabels;
  /** The page showing the dialog, e.g. "/flagship". */
  path: string;
  /** Open from old `#slug` links. Speakers only. */
  hashLinks?: boolean;
}): { open: (slug: string) => void; dialog: ReactNode } {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  /** Whether opening the dialog added a history entry that closing should undo. */
  const pushed = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const index = speakers.findIndex((speaker) => speaker.slug === openSlug);
  const open = index >= 0 ? speakers[index] : null;
  const prev = index > 0 ? speakers[index - 1] : null;
  const next = index >= 0 && index < speakers.length - 1 ? speakers[index + 1] : null;

  const openSpeaker = useCallback(
    (slug: string, { push }: { push: boolean }) => {
      if (!speakers.some((s) => s.slug === slug)) return;
      setOpenSlug(slug);
      if (push) {
        history.pushState(null, "", speakerPath(slug));
        pushed.current = true;
      } else {
        history.replaceState(null, "", speakerPath(slug));
      }
    },
    [speakers],
  );

  /** Clears the open speaker and puts the archive's URL back. Safe to call more than once. */
  const handleClosed = useCallback(() => {
    setOpenSlug(null);
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else if (location.pathname !== path || location.hash) {
      history.replaceState(null, "", path + location.search);
    }
  }, [path]);

  // The dialog's `close` event is queued as a task, which browsers throttle in
  // background tabs — so explicit closes clean up directly rather than waiting.
  // Escape still arrives through `onClose`.
  const closeSpeaker = useCallback(() => {
    dialog.current?.close();
    handleClosed();
  }, [handleClosed]);

  // Old deep links: /speakers#jeff-harmon opens straight into that speaker.
  useEffect(() => {
    if (!hashLinks) return;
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
      if (location.pathname !== path) return;
      pushed.current = false;
      dialog.current?.close();
      setOpenSlug(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [path]);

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
      // One soft fade at every size, in step with the backdrop's (below). An
      // even ease: anything front-loaded reads as a jump on a full screen.
      gsap.fromTo(
        panel.current,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: timing.duration.base, ease: "sine.inOut", clearProps: "transform" },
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
  const role = open?.title;

  return {
    open: (slug) => openSpeaker(slug, { push: true }),
    dialog: (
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
        "backdrop:transition-opacity backdrop:duration-base backdrop:ease-in-out-quad starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none",
      ].join(" ")}
    >
      {open ? (
        <div
          ref={panel}
          className="relative flex size-full flex-col bg-ink-900 md:max-h-dialog md:max-w-6xl md:flex-row md:border md:border-rule"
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
            <div className="relative hidden bg-ink-800 md:block md:w-1/3 md:shrink-0">
              <PanelPhoto key={open.slug} image={open.headshot} sizes="34vw" />
              <SpeakerTags speaker={open} labels={labels} />
            </div>
          ) : null}

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {/* The only thing that scrolls; it never hands the scroll on to the page. */}
            <div ref={column} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-12 md:px-10 md:pt-12">
              {open.headshot ? (
                <div className="relative -mx-6 mb-6 aspect-square overflow-hidden bg-ink-800 md:hidden">
                  <PanelPhoto key={open.slug} image={open.headshot} sizes="100vw" />
              <SpeakerTags speaker={open} labels={labels} />
                </div>
              ) : null}

              <h2 id="speaker-dialog-name" className="text-statement font-medium md:pr-4 md:text-display">
                <SpeakerName name={open.name} />
              </h2>
              {role ? <p className="mt-4 text-heading text-pretty text-ink-200">{role}</p> : null}
              <SpeakerLinks speaker={open} className="mt-6" />
              {open.talk ? (
                <h3 className="mt-14 text-title font-medium text-balance">
                  {open.talk.title}
                  {open.talk.workingTitle ? (
                    <span className="ml-3 text-small font-normal tracking-normal whitespace-nowrap text-muted">
                      {labels.workingTitleLabel}
                    </span>
                  ) : null}
                </h3>
              ) : null}
              {open.talk?.premise ? <p className="mt-5 text-lead text-ink-100">{open.talk.premise}</p> : null}

              {videoId ? (
                <YouTubeEmbed
                  key={videoId}
                  videoId={videoId}
                  title={`${open.name}: ${open.talk?.title ?? "TEDxHarvardSquare talk"}`}
                  className="mt-8 bg-ink-950"
                />
              ) : null}

              {open.bio ? (
                <p className="mt-10 text-lead text-ink-300 whitespace-pre-line">{open.bio}</p>
              ) : null}
              <SpeakerFacts speaker={open} labels={labels} />
            </div>

            {/* Pinned under the text: step through the archive without closing. */}
            <nav aria-label="More speakers" className="flex shrink-0 items-stretch bg-ink-800">
              <StepButton speaker={prev} direction="prev" onStep={(slug) => openSpeaker(slug, { push: false })} />
              <p className="flex items-center px-4 text-small text-muted tabular-nums" aria-live="polite">
                {`${index + 1} / ${speakers.length}`}
              </p>
              <StepButton speaker={next} direction="next" onStep={(slug) => openSpeaker(slug, { push: false })} />
            </nav>
          </div>
        </div>
      ) : null}
    </dialog>
    ),
  };
}

/** The portrait in the dialog. It fades in once loaded rather than popping in. */
function PanelPhoto({ image, sizes }: { image: ImageContent; sizes: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      onLoad={() => setLoaded(true)}
      style={{ objectPosition: objectPosition(image.focus, PORTRAIT_FOCUS) }}
      className={`object-cover transition-opacity duration-base ${loaded ? "opacity-100" : "opacity-0"}`}
    />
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
        "group flex min-w-0 flex-1 items-center gap-3 px-6 py-4 text-small text-ink-300 transition-colors duration-hover",
        "hover:text-foreground disabled:pointer-events-none disabled:opacity-30",
        direction === "next" ? "flex-row-reverse text-right" : "",
      ].join(" ")}
    >
      <Arrow
        aria-hidden
        className={`size-4 shrink-0 transition-transform duration-hover ${direction === "prev" ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`}
      />
      <span className="truncate">{speaker ? speaker.name : direction === "prev" ? "Previous" : "Next"}</span>
    </button>
  );
}
