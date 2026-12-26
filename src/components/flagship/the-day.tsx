"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, timing } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PhotoFray } from "@/components/flagship/photo-fray";
import type { FlagshipPageCopy } from "@/content/types";
import { cn } from "@/lib/utils";

type Reason = FlagshipPageCopy["reasons"][number];

/**
 * From `md` up each reason is one row of the 12-column grid: the photo takes
 * seven columns, one is left empty, and the text takes the last four. Rows
 * alternate which side the photo is on, and the text is centred against the
 * photo so the pair reads as one unit with equal space above and below.
 * Phones stack photo, then text.
 */
const ROW = [
  { photo: "md:col-start-1", text: "md:col-start-9", photoSide: "left" as const, fray: "md:mask-fray-r" },
  { photo: "md:col-start-6", text: "md:col-start-1", photoSide: "right" as const, fray: "md:mask-fray-l" },
  { photo: "md:col-start-1", text: "md:col-start-9", photoSide: "left" as const, fray: "md:mask-fray-r" },
];

/** A reason's photograph, on its own: the title is set with the text. */
function ReasonPhoto({ reason, className, fray }: { reason: Reason; className: string; fray: string }) {
  const focus = reason.image?.focus ?? { x: 0.5, y: 0.5 };
  return (
    <figure data-tile="photo" className={cn("col-span-4 md:col-span-7 md:row-start-1", className)}>
      <div data-frame className={cn("relative aspect-3/2 overflow-hidden bg-ink-900", fray)}>
        {reason.image && (
          <div data-drift className="absolute inset-0">
            <Image
              data-photo
              src={reason.image.src}
              alt={reason.image.alt}
              fill
              sizes="(min-width: 768px) 58vw, 100vw"
              style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
              className="object-cover"
            />
          </div>
        )}
      </div>
    </figure>
  );
}

/** A reason's words: its title and one paragraph. */
function ReasonText({ reason, row }: { reason: Reason; row: (typeof ROW)[number] }) {
  return (
    <div data-tile="type" className={cn("relative col-span-4 md:col-span-4 md:row-start-1", row.text)}>
      <div data-dot-clear className="relative flex flex-col gap-5">
        <h3 className="text-title font-medium text-balance">{reason.title}</h3>
        {reason.body && <p className="max-w-md text-lead text-ink-300">{reason.body}</p>}
      </div>
    </div>
  );
}

/**
 * The day, after the theme statement: the three reasons to come as
 * photographs, each with its title and one paragraph opposite. The date, venue
 * and tickets stay in the hero and the venue section, so nothing is said twice
 * in a row. Airy like the rest of the page: open space between the rows, no
 * tile surfaces, no type over photos, no rules.
 *
 * It assembles as it scrolls in, the page's one set piece: each photo opens
 * from a thin slit while the image inside settles from a slight zoom; the text
 * beside it rises after. Photos then drift a little inside their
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

  const shown = reasons.slice(0, ROW.length);

  return (
    <div ref={ref} className="flex flex-col gap-y-20 overflow-x-clip md:gap-y-32">
      {shown.map((reason, i) => (
        <div key={i} className="relative grid grid-cols-4 items-center gap-x-6 gap-y-8 md:grid-cols-12">
          <PhotoFray image={reason.image} photoSide={ROW[i].photoSide} salt={i + 1} />
          <ReasonPhoto reason={reason} className={ROW[i].photo} fray={ROW[i].fray} />
          <ReasonText reason={reason} row={ROW[i]} />
        </div>
      ))}
    </div>
  );
}
