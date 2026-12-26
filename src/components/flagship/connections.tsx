import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { HalftonePhoto } from "@/components/home/halftone-photo";
import type { Image as ContentImage } from "@/content/types";

export type Connection = { title: string; href: string };

/**
 * The people in the room: a heading, then the ways to stay connected as large
 * rows (type and an arrow, a line between them, no blurbs). The edition's
 * audience sits beside it, printed in the page's own red dots: the field that
 * came apart up the page has gathered into people.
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
    <div className="grid grid-cols-4 items-center gap-x-6 gap-y-14 md:grid-cols-12">
      {image && (
        <div className="col-span-4 -mx-6 md:col-span-6 md:mr-0">
          <HalftonePhoto image={image} focus={focus} ratio={1} cell={5} exposure={1.25} pointer={false} />
        </div>
      )}
      <div className={image ? "col-span-4 flex flex-col gap-10 md:col-span-5 md:col-start-8" : "col-span-4 flex flex-col gap-10 md:col-span-9"}>
        <Reveal as="h2" className="text-display font-medium text-balance">
          <span id="connections-title" data-dot-clear>{heading}</span>
        </Reveal>
        {links.length > 0 && (
          <Reveal as="ul" stagger className="divide-y divide-rule">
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
    </div>
  );
}
