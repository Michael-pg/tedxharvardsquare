import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import type { Image as ContentImage } from "@/content/types";

export type Connection = { title: string; href: string };

/**
 * The people in the room: a heading, their photograph running off the left
 * edge, then the ways to stay connected as large rows (type and an arrow, a
 * line between them, no blurbs). Phones read in that order, so the photo sits
 * inside the section instead of opening it as the venue's does.
 */
export function Connections({
  heading,
  image,
  links,
}: {
  heading: string;
  image?: ContentImage;
  links: Connection[];
}) {
  const focus = image?.focus ?? { x: 0.5, y: 0.5 };
  return (
    <div className="grid grid-cols-4 gap-x-6 gap-y-10 md:grid-cols-12">
      <Reveal as="h2" className={cn("col-span-4 text-display font-medium text-balance", image ? "md:col-span-6 md:col-start-7 md:self-end" : "md:col-span-9")}>
        <span id="connections-title" data-dot-clear>{heading}</span>
      </Reveal>
      {image && (
        <Reveal className="col-span-4 -ml-6 md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1">
          <div className="relative aspect-4/5 overflow-hidden bg-ink-900">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 42vw, 100vw"
              style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
              className="object-cover"
            />
          </div>
        </Reveal>
      )}
      {links.length > 0 && (
          <Reveal as="ul" stagger className={cn("col-span-4 divide-y divide-rule", image ? "md:col-span-6 md:col-start-7" : "md:col-span-9")}>
            {links.map((link) => {
              const external = /^https?:\/\//.test(link.href);
              const Arrow = external ? ArrowUpRight : ArrowRight;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center justify-between gap-6 py-5"
                  >
                    <span data-dot-clear className="text-heading font-medium text-balance">{link.title}</span>
                    <Arrow
                      aria-hidden="true"
                      className="size-5 shrink-0 text-muted transition-colors duration-fast group-hover:text-foreground group-focus-visible:text-foreground"
                    />
                  </Link>
                </li>
              );
            })}
          </Reveal>
      )}
    </div>
  );
}
