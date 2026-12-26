import type { ReactNode } from "react";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SplitReveal } from "@/components/motion/split-reveal";
import type { Image as ImageContent } from "@/content";

/**
 * The first screen of a supporting page (Sponsor, About): the title at the top
 * left with its action, and one photograph low on the right, fading to black
 * toward the words. Home and Flagship set their titles at the bottom; the
 * opposite corner marks a page beneath them, as on Speakers.
 */
export function PhotoHero({
  title,
  lead,
  image,
  children,
}: {
  title: string;
  lead?: string;
  image?: ImageContent;
  /** The buttons. */
  children?: ReactNode;
}) {
  const focus = image?.focus ?? { x: 0.5, y: 0.5 };
  return (
    <header className="relative isolate min-h-svh overflow-hidden px-6 pt-28 pb-12 md:pt-40">
      {image && (
        <div className="absolute inset-x-0 top-2/5 bottom-0 -z-10 md:top-0 md:left-1/4">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 768px) 75vw, 100vw"
            style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
            className="object-cover"
          />
          {/* Black toward the title: from above on phones, from the left on
              wider screens, where the top is also held down for the menu. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-background from-40% to-transparent md:from-10%" />
          <div aria-hidden className="absolute inset-y-0 left-0 hidden w-3/4 bg-linear-to-r from-background via-background/70 to-transparent md:block" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-background to-transparent" />
        </div>
      )}
      <SplitReveal
        as="h1"
        by="lines"
        onScroll={false}
        className="max-w-3xl text-hero font-medium text-balance md:text-display"
      >
        {title}
      </SplitReveal>
      <Reveal
        delay={0.2}
        onScroll={false}
        className="mt-6 flex flex-col items-start gap-8 md:mt-8"
      >
        {lead && (
          <p className="max-w-md text-lead text-pretty text-ink-300">{lead}</p>
        )}
        {children && (
          <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
        )}
      </Reveal>
    </header>
  );
}
