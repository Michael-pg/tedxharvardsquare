"use client";

import { useEffect, useRef, useState } from "react";
import { HalftonePhoto } from "@/components/home/halftone-photo";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { Image as ImageContent } from "@/content";

/** How long each face holds before the next prints over it. */
const HOLD_MS = 4500;

/**
 * The lineup, one face at a time, printed in the site's red dots: each settles
 * in from the top as the last one fades. Everyone gets the same size and the
 * same time. Decoration: the portraits themselves are further down the page.
 * Under reduced motion the first face simply stays.
 */
export function FacesInDots({ images, className }: { images: ImageContent[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (reducedMotion || images.length < 2) return;
    const id = window.setInterval(() => {
      const bottom = root.current?.getBoundingClientRect().bottom ?? 0;
      if (!document.hidden && bottom > 0) setTurn((t) => t + 1);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, images.length]);

  return (
    <div ref={root} aria-hidden="true" className={cn("pointer-events-none", className)}>
      {[turn - 1, turn].map((t) => {
        const image = t >= 0 ? images[t % images.length] : undefined;
        return (
          image && (
            <div
              key={t}
              className={cn("absolute inset-0 transition-opacity duration-slow", t === turn ? "opacity-100" : "opacity-0")}
            >
              <HalftonePhoto
                image={{ ...image, alt: "" }}
                focus={image.focus ?? { x: 0.5, y: 0.3 }}
                cell={10}
                blur={0.4}
                quiet
                className="size-full"
              />
            </div>
          )
        );
      })}
    </div>
  );
}
