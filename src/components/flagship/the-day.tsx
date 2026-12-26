"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, timing } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PhotoFray } from "@/components/flagship/photo-fray";
import type { FlagshipPageCopy } from "@/content/types";
import { cn } from "@/lib/utils";

type Reason = FlagshipPageCopy["reasons"][number];

/** The photo inside its frame. The motion below finds it by its data attributes. */
function Photo({ reason, className, sizes, heads = false }: {
  reason: Reason;
  className: string;
  sizes: string;
  /** A wide crop of a crowd: hold above the middle so faces and tables both stay in. */
  heads?: boolean;
}) {
  const { x, y } = reason.image?.focus ?? { x: 0.5, y: 0.5 };
  const focus = { x, y: heads ? Math.min(y, 0.45) : y };
  return (
    <div data-frame className={cn("relative overflow-hidden bg-ink-900", className)}>
      {reason.image && (
        <div data-drift className="absolute inset-0">
          <Image
            data-photo
            src={reason.image.src}
            alt={reason.image.alt}
            fill
            sizes={sizes}
            style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}

/** Every row shares one inner edge: whatever sits on the right starts at column 7. */
const ROW = "relative grid grid-cols-4 gap-x-6 md:grid-cols-12";

/** One person on stage: a tall photo off the right edge, the title at its largest. */
function OnePerson({ reason }: { reason: Reason }) {
  return (
    <div data-dot-scene="recede" className={cn(ROW, "items-center gap-y-10")}>
      <PhotoFray image={reason.image} photoSide="right" salt={1} />
      <figure data-tile="photo" className="col-span-4 -mr-6 ml-6 md:col-span-6 md:col-start-7 md:row-start-1 md:ml-0">
        <Photo reason={reason} className="aspect-4/5 mask-fray-l md:aspect-square" sizes="(min-width: 768px) 50vw, 100vw" />
      </figure>
      <div data-tile="type" className="relative col-span-4 md:col-span-6 md:col-start-1 md:row-start-1">
        <div data-dot-clear className="flex flex-col gap-6 md:gap-8">
          <h3 className="text-statement font-medium text-balance md:text-display">{reason.title}</h3>
          {reason.body && <p className="max-w-md text-lead text-ink-300">{reason.body}</p>}
        </div>
      </div>
    </div>
  );
}

/** Everyone at the tables: the words first, then the room from edge to edge. */
function WholeRoom({ reason }: { reason: Reason }) {
  return (
    <div data-dot-scene="recede" className="flex flex-col gap-10 md:gap-16">
      <div data-tile="type">
        <div data-dot-clear className={cn(ROW, "items-baseline gap-y-4")}>
          <h3 className="col-span-4 text-title font-medium text-balance md:col-span-5">{reason.title}</h3>
          {reason.body && (
            <p className="col-span-4 max-w-md text-lead text-ink-300 md:col-span-5 md:col-start-7">{reason.body}</p>
          )}
        </div>
      </div>
      <figure data-tile="photo" className="-mx-6">
        <Photo reason={reason} className="aspect-4/3 md:aspect-2/1" sizes="100vw" heads />
      </figure>
    </div>
  );
}

/**
 * Someone met: the paragraph is the picture, set large, beside a small photo
 * with the title at its foot. The title never sits above the paragraph, where
 * it would read as an eyebrow.
 */
function TwoPeople({ reason }: { reason: Reason }) {
  return (
    <div data-dot-scene="recede" className={cn(ROW, "gap-y-10")}>
      <div className="col-span-4 grid grid-cols-2 items-end gap-x-6 gap-y-6 md:col-span-3 md:flex md:flex-col md:items-start">
        <figure data-tile="photo" className="md:w-full">
          <Photo reason={reason} className="aspect-square" sizes="(min-width: 768px) 25vw, 50vw" />
        </figure>
        <h3 data-tile="type" className="text-heading font-medium text-balance">
          <span data-dot-clear>{reason.title}</span>
        </h3>
      </div>
      {reason.body && (
        <p data-tile="type" className="col-span-4 text-title font-medium text-pretty md:col-span-6 md:col-start-7 md:text-display">
          <span data-dot-clear>{reason.body}</span>
        </p>
      )}
    </div>
  );
}

/** Each reason has its own shape, in the order Studio lists them. */
const BEATS = [OnePerson, WholeRoom, TwoPeople];
/** Between them the page's dots cross the open space, one side to the other. */
const CROSSINGS = ["left", "right"];

/**
 * The day, after the hero: the three reasons to come. Each is a title, one
 * paragraph and a photograph, but no two are built alike (owner: the sections
 * felt repetitive in type and image). One person large, then the whole room,
 * then two people. What parts them is open space with the dot field moving
 * through it, never a line. The date, venue and tickets stay in the hero and
 * the venue section, so nothing is said twice in a row.
 *
 * It assembles as it scrolls in, the page's one set piece: each photo opens
 * from a thin slit while the image inside settles from a slight zoom; the text
 * rises after. Photos then drift a little inside their
 * frames as the page moves; the frames themselves never move or tilt. Under
 * reduced motion, or without JS, every tile is simply there.
 */
export function TheDay({ reasons }: { reasons: Reason[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const photos = gsap.utils.toArray<HTMLElement>('[data-tile="photo"]');
      const types = gsap.utils.toArray<HTMLElement>('[data-tile="type"]');

      gsap.set(photos.map((tile) => tile.querySelector("[data-frame]")), { clipPath: "inset(48% 0% 48% 0%)" });
      gsap.set(types, { autoAlpha: 0, y: 24 });
      photos.forEach((tile) => gsap.set(tile.querySelectorAll("[data-photo]"), { scale: 1.18 }));

      // Tiles entering together open in a ripple rather than all at once.
      ScrollTrigger.batch([...photos, ...types], {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          batch.forEach((tile, i) => {
            const delay = i * 0.12;
            if ((tile as HTMLElement).dataset.tile === "photo") {
              gsap.to(tile.querySelector("[data-frame]"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: timing.ease.expo, delay });
              gsap.to(tile.querySelectorAll("[data-photo]"), { scale: 1, duration: 1.6, ease: timing.ease.expo, delay });
            } else {
              gsap.to(tile, { autoAlpha: 1, y: 0, duration: timing.duration.base, ease: timing.ease.out, delay: delay + 0.2 });
            }
          });
        },
      });

      // The drift: inside the frame only, so the grid itself stays still.
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((drift) => {
        gsap.fromTo(
          drift,
          { yPercent: -4, scale: 1.1 },
          {
            yPercent: 4,
            scale: 1.1,
            ease: "none",
            scrollTrigger: { trigger: drift.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    },
    { scope: ref, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  const shown = reasons.slice(0, BEATS.length);

  return (
    <div ref={ref} className="overflow-x-clip">
      {shown.map((reason, i) => {
        const Beat = BEATS[i];
        return (
          <Fragment key={i}>
            {i > 0 && <div aria-hidden data-dot-scene={CROSSINGS[i - 1]} className="h-40 md:h-64" />}
            <div className="px-6">
              <Beat reason={reason} />
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
