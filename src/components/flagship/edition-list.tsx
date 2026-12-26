import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";

/** A past edition, with every line already written by the page. */
export type PastEditionRow = {
  number: number;
  year: number;
  /** The theme, or "Edition N" when it has none on record. */
  title: string;
  /** The day, without the year: the year is set beside it. */
  when?: string;
  where?: string;
  recap?: string;
  /** e.g. "12 talks", "373 attended". */
  figures: string[];
  /** Its lineup on /speakers. */
  href: string;
};

/**
 * Past Flagships, newest first, set in type alone: the year large, in the same
 * grey as the year beside Speakers, so the page counts back from this one. The
 * theme, one line of where and how it went, and a way to the talks sit
 * opposite. No photographs: it follows the venue's full-screen one, and the
 * audience comes straight after. Rows are set apart by space alone.
 */
export function EditionList({ editions, watchLabel }: { editions: PastEditionRow[]; watchLabel: string }) {
  return (
    <Reveal as="ol" stagger className="flex flex-col gap-y-16 md:gap-y-24">
      {editions.map((edition) => {
        const meta = [edition.when, edition.where, ...edition.figures].filter(Boolean);
        return (
          <li key={edition.number} className="grid grid-cols-4 items-start gap-x-6 gap-y-4 md:grid-cols-12">
            <p className="col-span-4 text-statement font-medium text-muted md:col-span-6">
              <span data-dot-clear>{edition.year}</span>
            </p>
            <div data-dot-clear className="col-span-4 flex flex-col items-start gap-3 md:col-span-6 md:col-start-7">
              <h3 className="text-title font-medium text-balance">{edition.title}</h3>
              <p className="text-body text-muted">{meta.join(" · ")}</p>
              {edition.recap && <p className="max-w-xl text-body text-ink-300">{edition.recap}</p>}
              <TextLink href={edition.href}>{watchLabel}</TextLink>
            </div>
          </li>
        );
      })}
    </Reveal>
  );
}
