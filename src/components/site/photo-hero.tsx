import type { ReactNode } from "react";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SplitReveal } from "@/components/motion/split-reveal";
import type { Image as ImageContent } from "@/content";

/**
 * The first screen of a supporting page (Sponsor, About): one photograph to
 * the edges, the page's statement set large across its lower half, then a line
 * of explanation and the action. The photo melts into the page's black, so the
 * type always sits on dark. On phones it holds the top of the screen and the
 * statement climbs over its lower edge; from `md` it fills the screen.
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
    <header className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden px-6 pt-40 pb-12 md:pb-16">
      {image && (
        <div className="absolute inset-x-0 top-0 -z-10 h-2/3 md:h-full">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="100vw"
            style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-background via-background/40 to-transparent" />
          {/* Keeps the logo readable over a bright photo. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-background/90 to-transparent" />
        </div>
      )}
      <SplitReveal
        as="h1"
        by="lines"
        onScroll={false}
        className="max-w-4xl text-hero font-medium text-balance md:text-display"
      >
        {title}
      </SplitReveal>
      <Reveal
        delay={0.2}
        onScroll={false}
        className="mt-8 flex flex-col items-start gap-8 md:mt-12 md:flex-row md:items-end md:justify-between md:gap-16"
      >
        {lead && (
          <p className="max-w-2xl text-lead text-pretty text-ink-200">{lead}</p>
        )}
        {children && (
          <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
        )}
      </Reveal>
    </header>
  );
}
