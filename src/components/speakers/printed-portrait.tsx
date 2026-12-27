"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { HalftonePhoto } from "@/components/home/halftone-photo";
import type { Image as ImageContent } from "@/content/types";
import { PORTRAIT_FOCUS, objectPosition } from "@/lib/object-position";

/**
 * A speaker portrait that arrives as a print and develops into a photograph.
 * The frame first settles in as red halftone (the home page's material, see
 * `HalftonePhoto`), then, scrubbed by the scroll, the black-and-white
 * photograph lightens in over it and the dots fade away. By the time the
 * portrait reaches the middle of the screen it is just the photo, so no face
 * is ever hidden behind a hover. Scrolling back up re-prints it.
 *
 * Hover (or keyboard focus on the surrounding link, via `group`) brings the
 * colour back, as everywhere else portraits appear. `color` develops straight
 * into the colour photograph, for a portrait that isn't a link.
 *
 * `scatter` knocks the print's bands sideways by up to that many pixels; they
 * fall into line as the portrait scrolls up.
 *
 * Without JS, or under reduced motion, it is simply the photograph: the print
 * is never mounted.
 */
export function PrintedPortrait({
  image,
  sizes,
  className,
  scatter = 0,
  color = false,
  priority = false,
}: {
  image: ImageContent;
  sizes: string;
  className?: string;
  scatter?: number;
  color?: boolean;
  priority?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const focus = image.focus ?? PORTRAIT_FOCUS;

  useGSAP(
    () => {
      const photo = root.current?.querySelector<HTMLElement>("[data-photo]");
      const print = root.current?.querySelector<HTMLElement>("[data-print]");
      if (!photo) return;
      gsap.set(photo, { autoAlpha: 1 });
      if (reducedMotion || !print) return;
      gsap
        .timeline({
          // The print is held a little back: one red moment per viewport, and
          // a white studio backdrop prints as a solid block of red.
          scrollTrigger: { trigger: root.current, start: "top 95%", end: "center 50%", scrub: 0.6 },
        })
        .fromTo(photo, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", duration: 0.6 }, 0.4)
        .fromTo(print, { autoAlpha: 0.9 }, { autoAlpha: 0, ease: "none", duration: 0.4 }, 0.6);
    },
    { scope: root, dependencies: [reducedMotion] },
  );

  return (
    <div ref={root} className={cn("relative aspect-4/5 overflow-hidden bg-ink-900", className)}>
      {!reducedMotion && (
        <div data-print aria-hidden="true" className="absolute inset-0">
          <HalftonePhoto
            image={{ ...image, alt: "" }}
            ratio={4 / 5}
            focus={focus}
            cell={8}
            blur={0.6}
            scatter={scatter}
            pointer={false}
            className="w-full"
          />
        </div>
      )}
      {/* Lightened onto the print, so while both show, the red fills the
          photo's shadows rather than sitting on top of it. */}
      <div data-photo data-animate className="absolute inset-0 mix-blend-lighten">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          sizes={sizes}
          style={{ objectPosition: objectPosition(focus) }}
          className={cn(
            "object-cover",
            !color &&
              "grayscale transition duration-hover ease-out-quart group-hover:scale-103 group-hover:grayscale-0 group-focus-visible:grayscale-0",
          )}
        />
      </div>
    </div>
  );
}
