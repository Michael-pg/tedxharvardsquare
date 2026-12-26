import Image from "next/image";
import type { Image as ImageContent, Partner } from "@/content";

/**
 * Current partners, in a row with wide space between them: the logo in
 * white with the partner's name beneath, both on the page's left edge.
 *
 * TEDx rules: partner logos never appear on the homepage, and wherever they
 * do appear they must be smaller than the event's own logo (the header lockup
 * is 40px / 48px tall and about 142px wide, so these fit within 36px / 44px
 * tall and 120px / 136px wide).
 *
 * Uses the white "on dark" logo; a partner with only a full-colour logo is
 * flattened to white so the set stays one colour. Links to the partner's site
 * when Studio has a URL for it.
 */
export function PartnerWall({ partners }: { partners: Partner[] }) {
  return (
    <ul className="flex flex-wrap gap-x-20 gap-y-14 md:gap-x-32">
      {partners.map((partner) => {
        const logo: ImageContent | undefined = partner.logoOnDark ?? partner.logo;
        if (!logo) return null;
        const ratio = logo.width && logo.height ? logo.width / logo.height : 3;
        const body = (
          <>
            <Image
              src={logo.src}
              alt={logo.alt || `${partner.name} logo`}
              width={Math.round(176 * ratio)}
              height={176}
              className={`h-9 w-auto max-w-30 object-contain opacity-80 transition-opacity duration-hover group-hover:opacity-100 md:h-11 md:max-w-34 ${
                partner.logoOnDark ? "" : "brightness-0 invert"
              }`}
            />
            <span aria-hidden className="text-small text-muted">
              {partner.name}
            </span>
          </>
        );
        const cell = "group flex flex-col items-start gap-5";
        return (
          <li key={partner.slug}>
            {partner.url ? (
              <a href={partner.url} target="_blank" rel="noopener noreferrer" className={cell}>
                {body}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              <div className={cell}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
