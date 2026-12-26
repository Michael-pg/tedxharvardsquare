"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { HalftonePhoto } from "@/components/home/halftone-photo";
import type { Image as ImageContent } from "@/content";
import { PHOTO_FOCUS, objectPosition } from "@/lib/object-position";

/** Tailwind's `lg`. */
const DESKTOP = "(min-width: 64rem)";

/**
 * The venue photo, full bleed, arriving the way every photograph on the site
 * does: a red halftone print that, once it fills the screen, develops into the
 * colour photograph as the print fades away. Scrolling back up reverses it.
 *
 * On phones and upright tablets it is a wide frame above the text instead: a tall screen would crop
 * the room down to its dark ceiling.
 *
 * Without JS, or under reduced motion, it is simply the photograph.
 */
export function VenueBackdrop({ image }: { image: ImageContent }) {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const focus = image.focus ?? PHOTO_FOCUS;

  useGSAP(
    () => {
      const photo = root.current?.querySelector<HTMLElement>("[data-photo]");
      const print = root.current?.querySelector<HTMLElement>("[data-print]");
      if (!photo) return;
      gsap.set(photo, { autoAlpha: 1 });
      if (reducedMotion || !print) return;
      gsap
        .timeline({
          scrollTrigger: { 
            trigger: root.current,
            // The short frame develops while it is mid-screen, not as it leaves.
            start: () => (window.matchMedia(DESKTOP).matches ? "top 35%" : "top 75%"),
            end: () => (window.matchMedia(DESKTOP).matches ? "top top" : "top 30%"),
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(photo, { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", duration: 0.8 }, 0)
        .fromTo(print, { autoAlpha: 1 }, { autoAlpha: 0, ease: "none", duration: 0.6 }, 0.4);
    },
    { scope: root, dependencies: [reducedMotion] },
  );

  return (
    <div ref={root} className="relative aspect-3/2 bg-background lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
      {!reducedMotion && (
        <div data-print aria-hidden="true" className="absolute inset-0">
          <HalftonePhoto
            image={{ ...image, alt: "" }}
            focus={focus}
            cell={10}
            blur={0.4}
            exposure={3}
            className="size-full"
          />
        </div>
      )}
      {/* Lightened onto the print, so while both show the red fills the
          photo's shadows rather than sitting on top of it. */}
      <div data-photo data-animate className="absolute inset-0 mix-blend-lighten">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="100vw"
          style={{ objectPosition: objectPosition(focus) }}
          className="object-cover"
        />
      </div>
    </div>
  );
}
