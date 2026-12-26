import type { PortableTextBlock } from "@portabletext/react";

/**
 * Content model for TEDxHarvardSquare.
 *
 * These types are the contract between content and UI. Components import from
 * `@/content` (the repository in `index.ts`), never from Sanity directly — so
 * the storage shape can change without touching a single component.
 *
 * Fields are optional wherever the historical record is genuinely incomplete
 * (early editions, migrated Webflow entries). Components must handle absence
 * rather than the content layer inventing a value.
 */

export type Slug = string;

export type Image = {
  src: string;
  /** Required. Empty string only for genuinely decorative images. */
  alt: string;
  width?: number;
  height?: number;
  /** The Studio hotspot's centre, 0–1 on each axis: where a crop should stay. */
  focus?: { x: number; y: number };
};

export type Link = { label: string; href: string };

/** A yearly flagship conference. */
export type Edition = {
  slug: Slug;
  /** Sequential number as the org counts them — "Edition 3". */
  number: number;
  /** Calendar year the edition took place. Always known, unlike the exact date. */
  year: number;
  /** The year-defining theme, e.g. "Against Entropy". */
  theme?: string;
  /** One-paragraph framing of what the theme asks of the audience. */
  themeStatement?: string;
  /** ISO 8601 date. Absent when only the month or year is on record. */
  date?: string;
  venue?: Venue;
  status: "upcoming" | "past" | "announced";
  ticketUrl?: string;
  poster?: Image;
  /** One line on how it went, for "Over the years". Past editions only. */
  recap?: string;
  /** People in the room. Real figures only; absent rather than estimated. */
  attendance?: number;
  soldOut?: boolean;
  /** The Flagship page's copy, written for this edition. */
  page?: FlagshipPageCopy;
};

/** A past edition as "Over the years" on the Flagship page shows it. */
export type PastEdition = Edition & {
  talkCount: number;
  /** Its speakers (not performers), in lineup order. */
  speakerNames: string[];
  /** The first talk's stage photo: stands in while the edition has no poster. */
  still?: Image;
};

/** Copy for the Flagship page. Every part is optional; empty parts render as absence. */
export type FlagshipPageCopy = {
  /** e.g. "Cambridge, Massachusetts". */
  place?: string;
  /** Stands in for the date while it is unset, e.g. "February 2027". */
  month?: string;
  /** Fills the first screen. */
  heroImage?: Image;
  /** The theme statement, one line per item. */
  statement: string[];
  invitation?: string;
  questions: string[];
  /** "Why come", under the theme statement. */
  reasons: { title: string; body?: string; image?: Image }[];
  /** One running line naming who comes. */
  audience?: string;
  /** Real figures only; empty rather than estimated. */
  audienceStats: { value: string; label: string }[];
  audienceImage?: Image;
  programTitle?: string;
  programBody: string[];
  /** Relative (/program) or absolute. */
  programUrl?: string;
  /** Shown while the edition has no speakers, e.g. "Lineup announced in December." */
  speakersNote?: string;
  /** What a ticket includes. Empty until decided. */
  included: string[];
  /** Not shown since 2026-10-12 (was the collage); kept so the content survives. */
  photos: Image[];
  venueImage?: Image;
  /** Transit, parking, accessibility: one paragraph each. */
  venueNotes: string[];
  closeTitle?: string;
  closeBody: string[];
};

export type Venue = {
  name: string;
  addressLine?: string;
  city: string;
  state: string;
  /** Used for map / geo work; optional until confirmed. */
  coordinates?: { lat: number; lng: number };
};

/** Which programme a person appeared in. */
export type Track = "flagship" | "house";

export type Speaker = {
  slug: Slug;
  name: string;
  /**
   * Speakers give talks. Artists get a portrait and a page like speakers, but
   * are credited as artists. Performers appear in one line, without a page.
   */
  kind: "speaker" | "artist" | "performer";
  track: Track;
  /** Professional title, e.g. "Neuroscientist". */
  title?: string;
  /** One sentence, for search results and link previews. */
  shortBio?: string;
  bio?: string;
  pronouns?: string;
  /** How to say the name, e.g. "DEH-niz Kahp-TAHN". */
  pronunciation?: string;
  basedIn?: string;
  funFact?: string;
  /** Wording the speaker's employer requires beside their bio. */
  disclaimer?: string;
  /** Who took the headshot. */
  photoCredit?: string;
  /** Performer credit line, e.g. "Accompanied by Julian Oliver". */
  credit?: string;
  headshot?: Image;
  /** Flagship appearances belong to an edition; House appearances may not. */
  editionSlug?: Slug;
  links: Link[];
  /** Manual position within an edition's lineup. Lower sorts first. */
  order?: number;
};

export type Talk = {
  slug: Slug;
  title: string;
  /** The title may still change before the event. */
  workingTitle?: boolean;
  /** The one-sentence idea worth spreading. */
  premise?: string;
  speakerSlug: Slug;
  editionSlug?: Slug;
  /** Canonical TED.com or YouTube URL. Absent until the talk is published. */
  videoUrl?: string;
  /** A photo of the talk on stage. Absent until the organizers add one. */
  still?: Image;
  durationSeconds?: number;
  topicSlugs: Slug[];
};

/** A speaker as the archive shows them: person, talk, and edition together. */
export type SpeakerWithTalk = Speaker & {
  talk?: Pick<Talk, "slug" | "title" | "workingTitle" | "premise" | "videoUrl" | "still"> & {
    /** Topic labels, in the order Studio holds them. */
    topics?: string[];
  };
  editionYear?: number;
  editionStatus?: Edition["status"];
};

/** The recurring subject areas the org programs against. */
export type Topic = {
  slug: Slug;
  label: string;
};

/**
 * House — the year-round programming: salons, dinners, AMAs, workshops. This
 * is the part of the org that is not the flagship conference, and it deserves
 * equal structure. Formats mirror the org's own taxonomy from Webflow.
 */
export type HouseEvent = {
  slug: Slug;
  title: string;
  /** One line, shown on cards. */
  tagline?: string;
  format:
    | "mixer"
    | "founder-dinner"
    | "ama"
    | "salon"
    | "hackathon"
    | "workshop"
    | "other";
  date: string; // ISO 8601
  venue?: Venue;
  registrationUrl?: string;
  /** Editors can mark an event past early; otherwise it becomes past when its date does. */
  status: "upcoming" | "past";
  coverImage?: Image;
  gallery: Image[];
  attendeeCount?: number;
  keyQuote?: string;
};

export type Faq = {
  slug: Slug;
  question: string;
  answer: string;
};

export type TeamMember = {
  slug: Slug;
  name: string;
  role: string;
  headshot?: Image;
  /** Organizers are licence-holders; the distinction matters to TED. */
  isLicensee?: boolean;
};

export type Partner = {
  slug: Slug;
  name: string;
  tier?: "supporting" | "community" | "in-kind";
  logo?: Image;
  /** Single-colour version for the dark site background. */
  logoOnDark?: Image;
  url?: string;
};

/** Editorial content for the home page. */
export type HomePage = {
  /** The frames that fly through the hero. The choreography is timed for six. */
  heroImages: Image[];
  /** The speaker beside the home page's Flagship section. */
  flagshipPhoto?: Image;
  /** The talks in the home page's "Watch past talks" list, in order. */
  featuredTalkSlugs: Slug[];
};

/** The pitch on /sponsor. */
export type SponsorPage = {
  headline: string;
  photo?: Image;
  body: string[];
  /** Beside the pitch paragraphs. Empty until filled in Studio. */
  photos: Image[];
};

export type SiteConfig = {
  name: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  social: Link[];
  newsletterUrl?: string;
  /** The org's Luma calendar, where House events are listed and RSVPs taken. */
  lumaUrl?: string;
  contactEmail: string;
};

/** Menu destinations that carry their own photograph on hover. */
export type MenuImageKey = "flagship" | "house" | "speakers" | "sponsor";

/**
 * Photography for the full-screen menu: `general` shows on open, a page's own
 * image while its link is hovered. Absent keys fall back to `general`.
 */
export type MenuImages = { general?: Image } & Partial<Record<MenuImageKey, Image>>;

/** Everything the site-wide chrome needs, as stored in the Studio. */
export type SiteSettings = SiteConfig;

/** The policy pages linked from the footer, each a document under Pages. */
export type PolicyPageId = "codeOfConductPage" | "accessibilityPage" | "privacyPage" | "termsPage";

/**
 * A policy page's editable text. Every field may be empty, in which case the
 * page renders its built-in wording. `updated` is an ISO date (YYYY-MM-DD).
 */
export type PolicyPage = {
  title?: string;
  updated?: string;
  intro: PortableTextBlock[];
  body: PortableTextBlock[];
  seoDescription?: string;
};
