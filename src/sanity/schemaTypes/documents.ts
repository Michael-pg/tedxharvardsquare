import { defineArrayMember, defineField, defineType } from "sanity";
import { copyField } from "./pages";
import {
  CalendarDays,
  CircleHelp,
  Handshake,
  Megaphone,
  Mic,
  Settings,
  Tag,
  Users,
  Video,
} from "lucide-react";

/**
 * Document types. Each mirrors a type in `src/content/types.ts`. Where the
 * local model stores a `...Slug` string to point at another record, Sanity
 * stores a reference, and the GROQ projection flattens it back to the slug.
 *
 * Fields are optional wherever the historical record is incomplete — early
 * editions and migrated Webflow entries. Required-ness is reserved for things
 * the site genuinely cannot render without.
 */

const slugField = (source = "title") =>
  defineField({
    name: "slug",
    type: "slug",
    title: "URL name",
    description:
      "The part of the web address that identifies this item. Click Generate. Avoid changing it once published — existing links to it will stop working.",
    options: { source, maxLength: 96 },
    validation: (r) => r.required(),
  });

/** Manual sort position, for lists whose order is editorial rather than alphabetical. */
const orderField = defineField({
  name: "order",
  type: "number",
  description: "Position in the list. Lower numbers appear first.",
  validation: (r) => r.integer(),
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: Settings,
  // Tabs sort fields by where they appear on the site. Each page's headings,
  // intros and buttons are under Pages in the sidebar; this is what every page
  // shares.
  groups: [
    { name: "general", title: "General", default: true },
    { name: "footer", title: "Footer" },
    { name: "menu", title: "Menu" },
    { name: "contact", title: "Contact & social" },
    { name: "seo", title: "Search & sharing" },
  ],
  fields: [
    defineField({
      name: "tagline",
      title: "Site tagline",
      type: "string",
      group: ["general", "seo"],
      description:
        "Appears in the browser tab and in link previews, after the organization name. The home page shows it as its headline only when there is no Flagship edition.",
      validation: (r) => r.required(),
    }),
    copyField("footerHeading", "Sign-up heading", "The heading at the top of the footer, on every page.", { group: "footer", hidden: true }),
    copyField("footerBody", "Sign-up line", "At the top of the footer, on every page: what subscribers hear about.", { group: "footer", rows: 2 }),
    copyField("footerSubscribeLabel", "Subscribe button", "Opens the newsletter sign-up link (Contact & social).", {
      group: "footer",
    }),
    copyField("programsHeading", "Programs column heading", "", { group: "footer" }),
    copyField("organizationHeading", "Organization column heading", "", { group: "footer" }),
    copyField("followHeading", "Follow column heading", "Above the social links, Substack and Luma.", { group: "footer" }),
    copyField("policiesHeading", "Policies column heading", "", { group: "footer" }),
    copyField("substackLabel", "Substack link", "In the Follow column. Opens the newsletter sign-up link.", { group: "footer" }),
    copyField("lumaLabel", "Luma link", "In the Follow column. Opens the Luma calendar link.", { group: "footer" }),
    copyField("backToTopLabel", "Back-to-top button", "", { group: "footer" }),
    defineField({
      name: "name",
      title: "Organization name",
      type: "string",
      group: "seo",
      description: "Shown in the browser tab, in link previews, and in the site footer.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "description",
      title: "Search & link preview description",
      type: "text",
      rows: 3,
      group: "seo",
      description:
        "The summary Google shows under the site's name, and the text under link previews when the site is shared on social media or in messages. Aim for about 150 characters.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "url",
      title: "Site URL",
      type: "url",
      group: "seo",
      description: "The site's main web address. Only change this if the domain changes.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "locale",
      title: "Language code",
      type: "string",
      group: "seo",
      description: "Technical setting — leave as en-US.",
      initialValue: "en-US",
    }),
    defineField({
      name: "contactEmail",
      title: "Contact email",
      type: "string",
      group: "contact",
      description:
        'Where the "Contact" links in the menu and footer, and the email link on the FAQ page, send messages.',
      validation: (r) => r.required().email(),
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "array",
      group: "contact",
      description:
        "The org's social media profiles, listed in the footer under Follow in this order.",
      of: [defineArrayMember({ type: "link" })],
    }),
    defineField({
      name: "newsletterUrl",
      title: "Newsletter sign-up link",
      type: "url",
      group: "contact",
      description:
        'Where people go to subscribe to the newsletter. The footer\'s "Subscribe" button and its Substack link both point here.',
    }),
    defineField({
      name: "lumaUrl",
      title: "Luma calendar link",
      type: "url",
      group: "contact",
      description:
        'The org\'s Luma calendar. The House page\'s "Follow on Luma" button and the footer\'s Luma link point here.',
    }),
    defineField({
      name: "menuImages",
      title: "Menu images",
      type: "object",
      group: "menu",
      description:
        "Photographs for the full-screen menu. The general image shows when the menu opens; each page's image replaces it while that link is hovered. Empty slots fall back to the home-page hero photos.",
      fields: [
        defineField({ name: "general", title: "General", type: "accessibleImage" }),
        defineField({ name: "flagship", title: "Flagship", type: "accessibleImage" }),
        defineField({ name: "house", title: "House", type: "accessibleImage" }),
        defineField({ name: "speakers", title: "Speakers", type: "accessibleImage" }),
        defineField({ name: "sponsor", title: "Sponsor", type: "accessibleImage" }),
      ],
    }),
    copyField("navFlagship", "Flagship link", "In the top bar, the menu and the footer.", { group: "menu" }),
    copyField("navHouse", "House link", "In the top bar, the menu and the footer.", { group: "menu" }),
    copyField("navSpeakers", "Speakers link", "In the top bar, the menu and the footer.", { group: "menu" }),
    copyField("navSponsor", "Sponsor link", "In the menu and the footer, and the browser-tab title of the Sponsor page.", { group: "menu" }),
    copyField("navAbout", "About link", "In the menu and the footer.", { group: "menu" }),
    copyField("navFaq", "FAQ link", "In the menu and the footer.", { group: "menu" }),
    copyField("navContact", "Contact link", "In the menu and the footer. Opens an email to the contact address (Contact & social).", { group: "menu" }),
    copyField("navCodeOfConduct", "Code of conduct link", "In the footer's Policies column.", { group: "menu" }),
    copyField("navAccessibility", "Accessibility link", "In the footer's Policies column.", { group: "menu" }),
    copyField("navPrivacy", "Privacy link", "In the footer's Policies column.", { group: "menu" }),
    copyField("navTerms", "Terms link", "In the footer's Policies column.", { group: "menu" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const edition = defineType({
  name: "edition",
  title: "Edition",
  type: "document",
  icon: Megaphone,
  // The Flagship page's copy is written per edition, so it lives on the
  // edition, in its own tab.
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "page", title: "Flagship page" },
    { name: "recap", title: "Over the years" },
  ],
  fields: [
    defineField({
      name: "number",
      group: "details",
      type: "number",
      description:
        'Sequential number as the org counts them — "Edition 3". The current edition\'s number and theme appear in red above the home page headline.',
      validation: (r) => r.required().integer().positive(),
    }),
    defineField({
      name: "year",
      group: "details",
      type: "number",
      description: "The calendar year it took place. Speakers are grouped by this.",
      validation: (r) => r.required().integer().min(2020).max(2100),
    }),
    defineField({
      name: "theme",
      group: "details",
      type: "string",
      description: 'The year-defining theme, e.g. "Against Entropy".',
    }),
    { ...slugField("theme"), group: "details" },
    defineField({
      name: "themeStatement",
      group: "details",
      title: "Theme statement",
      type: "text",
      rows: 3,
      description:
        "One or two short sentences under the theme on the home page and the Flagship page, e.g. \"Everything tends toward disorder. Unless we choose otherwise.\"",
    }),
    defineField({
      name: "date",
      group: "details",
      type: "date",
      description: "Leave empty if only the month or year is on record.",
    }),
    defineField({ name: "venue", type: "venue", group: "details" }),
    defineField({
      name: "status",
      group: "details",
      type: "string",
      description:
        "The home page features the earliest edition that isn't Past. Mark an edition Past once it has happened.",
      options: {
        list: [
          { title: "Announced", value: "announced" },
          { title: "Upcoming", value: "upcoming" },
          { title: "Past", value: "past" },
        ],
        layout: "radio",
      },
      initialValue: "announced",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "ticketUrl",
      group: "details",
      title: "Ticket link",
      type: "url",
      description: "Where people buy tickets. Leave empty until sales open.",
    }),
    defineField({
      name: "poster",
      group: "details",
      type: "accessibleImage",
      description:
        "Key art or a stage photo for this edition, landscape. The home page prints it in red dots beside the edition's theme; until one is added, the first home page photo is used. Once the edition is Past, it is the photo in the Flagship page's \"Over the years\".",
    }),
    defineField({
      name: "recap",
      group: "recap",
      type: "string",
      description:
        'Shown once the edition is Past, in "Over the years" on the Flagship page. One line on how the day went, e.g. "A full day at Arrow Street Arts: talks, Discovery Sessions, and dinners across the Square."',
      validation: (r) => r.max(160),
    }),
    defineField({
      name: "attendance",
      group: "recap",
      title: "Attendance",
      type: "number",
      description:
        'People in the room. The site rounds it ("Nearly 400 in the room"), so a close count is fine; leave empty rather than guess.',
      validation: (r) => r.integer().positive(),
    }),
    defineField({
      name: "soldOut",
      group: "recap",
      title: "Sold out",
      type: "boolean",
      description: 'Tick if every ticket went. Shown on the Flagship page with the attendance, e.g. "Sold out. Nearly 400 in the room."',
    }),
    defineField({
      name: "place",
      title: "Place",
      type: "string",
      group: "page",
      description: 'Shown at the bottom of the Flagship page\'s first screen, beside the date, e.g. "Cambridge, Massachusetts".',
    }),
    defineField({
      name: "month",
      title: "Month, until the date is set",
      type: "string",
      group: "page",
      description: 'Shown wherever the date would be while the Date field is empty, e.g. "February 2027".',
    }),
    defineField({
      name: "heroImage",
      title: "Search photo",
      type: "accessibleImage",
      group: "page",
      description:
        "Not shown on the page. Search engines use it as the event's image. Landscape. Until set, the home page's Flagship photo is used.",
    }),
    defineField({
      name: "statement",
      // Not shown since 2026-10-12 (owner: the statement wasn't working under the hero); kept so the content survives.
      hidden: true,
      title: "Theme statement, line by line",
      type: "array",
      of: [{ type: "string" }],
      group: "page",
      description:
        "The large statement below the Flagship page's first screen. Each item is one line; the lines light up in turn as visitors scroll.",
    }),
    defineField({
      name: "invitation",
      type: "text",
      rows: 3,
      group: "page",
      description: "A paragraph under the theme statement: who comes, and what the day is.",
    }),
    defineField({
      name: "questions",
      // Not shown since the Flagship page was tightened (2026-10-12); kept so the content survives.
      hidden: true,
      type: "array",
      of: [{ type: "string" }],
      group: "page",
      description: "Set large after the invitation, each a little further right. Up to three.",
      validation: (r) => r.max(3),
    }),
    defineField({
      name: "reasons",
      title: "Why come",
      type: "array",
      group: "page",
      description:
        "The three reasons to come, in the grid straight after the theme statement: each a photo with its title and one paragraph. Three exactly.",
      of: [
        defineArrayMember({
          type: "object",
          name: "reason",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "body", type: "text", rows: 3 }),
            defineField({ name: "image", title: "Photo", type: "accessibleImage", description: "Cropped to 4:3." }),
          ],
          preview: { select: { title: "title", subtitle: "body", media: "image" } },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "audience",
      // Not shown since each reason became one paragraph (2026-12-26); kept so the content survives.
      hidden: true,
      title: "Who's in the room",
      type: "text",
      rows: 2,
      group: "page",
      description:
        'One running line naming who comes, in the grid under the theme on the Flagship page, e.g. "Scientists, engineers, founders, artists…".',
    }),
    defineField({
      name: "audienceStats",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Audience figures",
      type: "array",
      group: "page",
      description: 'Optional real figures shown under the line, e.g. "300" / "attendees". Leave empty rather than estimate.',
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({ name: "value", type: "string", validation: (r) => r.required() }),
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "audienceImage",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Who's in the room photo",
      type: "accessibleImage",
      group: "page",
      description: "A wide photo of the audience, under the line.",
    }),
    defineField({
      name: "programTitle",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Program heading",
      type: "string",
      group: "page",
      description: 'The heading beside the Flagship photo, e.g. "Meet what\'s next".',
    }),
    defineField({
      name: "programBody",
      // Not shown since the Flagship grid was lightened (2026-10-12); kept so the content survives.
      hidden: true,
      title: "Program text",
      type: "array",
      of: [{ type: "text", rows: 3 }],
      group: "page",
      description:
        'Only the first paragraph is shown: the format line in the grid under the theme on the Flagship page, e.g. "Talks, Discovery Sessions and conversations, all in one day."',
    }),
    defineField({
      name: "programUrl",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Program link",
      type: "url",
      group: "page",
      description:
        'Where "Explore the program" goes, e.g. /program or a full web address. Until it is set the page says "Program to be announced" and links to past talks.',
      validation: (r) => r.uri({ allowRelative: true, scheme: ["http", "https"] }),
    }),
    defineField({
      name: "speakersNote",
      title: "Speakers note",
      type: "string",
      group: "page",
      description:
        'Shown while no speakers are added to this edition, e.g. "Lineup announced in December." Speakers added to the edition replace the coming-soon state by themselves.',
    }),
    defineField({
      name: "included",
      title: "What's included",
      type: "array",
      of: [{ type: "string" }],
      group: "page",
      description: "What a ticket includes, one item each. Until filled, the page says details are on their way.",
    }),
    defineField({
      name: "photos",
      // Not shown since the collage gave way to Why come (2026-10-12); kept so the content survives.
      hidden: true,
      title: "Photos",
      type: "array",
      of: [defineArrayMember({ type: "accessibleImage" })],
      group: "page",
      description:
        "The collage under the theme statement: photos from past editions, in colour, scattered across the page. Eight to ten works best, a mix of stage, audience and conversation, landscape and portrait. Until filled, the home page's photos stand in.",
      validation: (r) => r.max(12),
    }),
    defineField({
      name: "venueImage",
      title: "Venue photo",
      type: "accessibleImage",
      group: "page",
      description: "The venue, inside or out, in colour. Fills the venue section edge to edge, with the date and venue name set over it.",
    }),
    defineField({
      name: "venueNotes",
      title: "Getting there",
      type: "array",
      of: [{ type: "text", rows: 2 }],
      group: "page",
      description: "Short notes beside the venue address: transit, parking, accessibility. One paragraph each.",
    }),
    defineField({
      name: "closeTitle",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Closing heading",
      type: "string",
      group: "page",
      description: 'The large centred heading near the end of the page, e.g. "Now what?". The ticket button sits under it.',
    }),
    defineField({
      name: "closeBody",
      // Not shown since the Flagship page rebuild (2026-10-09); kept so the content survives.
      hidden: true,
      title: "Closing text",
      type: "array",
      of: [{ type: "text", rows: 3 }],
      group: "page",
      description: "Paragraphs under the closing heading. The first is brighter than the rest.",
    }),
  ],
  orderings: [
    { title: "Newest first", name: "numberDesc", by: [{ field: "number", direction: "desc" }] },
  ],
  preview: {
    select: { number: "number", theme: "theme", year: "year", media: "poster" },
    prepare: ({ number, theme, year, media }) => ({
      title: `Edition ${number ?? "?"}${theme ? ` · ${theme}` : ""}`,
      subtitle: year ? String(year) : undefined,
      media,
    }),
  },
});

export const speaker = defineType({
  name: "speaker",
  title: "Speaker",
  type: "document",
  icon: Mic,
  groups: [
    { name: "lineup", title: "Lineup", default: true },
    { name: "profile", title: "Profile" },
    { name: "photo", title: "Photo" },
  ],
  fields: [
    defineField({
      name: "name",
      group: "lineup",
      type: "string",
      description: "Shown on the Speakers page.",
      validation: (r) => r.required(),
    }),
    { ...slugField("name"), group: "lineup" },
    defineField({
      name: "kind",
      group: "lineup",
      type: "string",
      description:
        "Speakers and artists get a portrait and their own page; artists are labelled Artist and show no talk. Performers are credited in one line under their edition.",
      options: {
        list: [
          { title: "Speaker", value: "speaker" },
          { title: "Artist", value: "artist" },
          { title: "Performer", value: "performer" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "speaker",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "track",
      group: "lineup",
      type: "string",
      description: "Which programme they appeared in.",
      options: {
        list: [
          { title: "Flagship", value: "flagship" },
          { title: "House", value: "house" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "flagship",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "edition",
      group: "lineup",
      type: "reference",
      to: [{ type: "edition" }],
      description:
        "Required for Flagship speakers. The Speakers page groups people by their edition's year.",
      validation: (r) =>
        r.custom((value, context) =>
          !value && (context.document as { track?: string } | undefined)?.track === "flagship"
            ? "Flagship speakers need an edition."
            : true,
        ),
    }),
    defineField({
      name: "title",
      group: "profile",
      type: "string",
      description:
        'Professional title, e.g. "Neuroscientist". Shown in small capitals under their name on the Speakers page.',
    }),
    defineField({ name: "organization", group: "profile", type: "string" }),
    defineField({
      name: "shortBio",
      group: "profile",
      title: "Short bio",
      type: "text",
      rows: 2,
      description: "One sentence, about 100 characters. Used in search results and link previews.",
      validation: (r) => r.max(160).warning("Search results cut off after about 160 characters."),
    }),
    defineField({
      name: "bio",
      group: "profile",
      type: "text",
      rows: 6,
      description: "Shown when a visitor opens this speaker on the Speakers page.",
    }),
    defineField({
      name: "credit",
      group: "lineup",
      type: "string",
      description: 'Performers only — e.g. "Accompanied by Julian Oliver".',
      hidden: ({ document }) => document?.kind !== "performer",
    }),
    defineField({
      name: "disclaimer",
      group: "profile",
      type: "text",
      rows: 2,
      description:
        'Shown under the bio, word for word. For speakers whose employer requires one, e.g. "The views expressed are strictly my own…".',
    }),
    // Pronouns and city: kept but not shown, the details are the year alone (2026-12-26).
    defineField({ name: "pronouns", group: "profile", type: "string", hidden: true, description: 'e.g. "She/her". Leave empty if not given.' }),
    defineField({
      name: "pronunciation",
      // Not shown since the details were cut back (2026-12-26); kept so the answers survive.
      hidden: true,
      group: "profile",
      title: "How to say the name",
      type: "string",
      description: 'e.g. "DEH-niz Kahp-TAHN".',
    }),
    defineField({ name: "basedIn", group: "profile", title: "Based in", type: "string", hidden: true, description: 'e.g. "Seattle, Washington".' }),
    defineField({ name: "funFact", group: "profile", title: "Fun fact", type: "string", hidden: true }),
    defineField({
      name: "headshot",
      group: "photo",
      type: "accessibleImage",
      description: "Portrait for the Speakers page. Square or portrait crops work best. Set the hotspot on the face so crops keep it.",
    }),
    defineField({
      name: "photoCredit",
      group: "photo",
      title: "Photo credit",
      type: "string",
      description: "The photographer's name only. Shown beside the portrait.",
    }),
    defineField({
      name: "links",
      group: "profile",
      type: "array",
      description: "Their website or profiles, listed under the bio.",
      of: [defineArrayMember({ type: "link" })],
    }),
    { ...orderField, group: "lineup" },
  ],
  orderings: [
    { title: "Lineup order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] },
    { title: "Name", name: "nameAsc", by: [{ field: "name", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", subtitle: "title", year: "edition.year", media: "headshot" },
    prepare: ({ title, subtitle, year, media }) => ({
      title,
      subtitle: [year, subtitle].filter(Boolean).join(" · "),
      media,
    }),
  },
});

export const talk = defineType({
  name: "talk",
  title: "Talk",
  type: "document",
  icon: Video,
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: "Shown under the speaker's name on the Speakers page.",
      validation: (r) => r.required(),
    }),
    slugField(),
    defineField({
      name: "workingTitle",
      title: "Working title",
      type: "boolean",
      description: "On while the title may still change. The site marks it as a working title; turn off once it is final.",
      initialValue: false,
    }),
    defineField({
      name: "premise",
      title: "Talk summary",
      type: "text",
      rows: 5,
      description: "What the talk is about, shown under its title on the speaker's page and panel. Leave empty to show nothing.",
    }),
    defineField({
      name: "speaker",
      type: "reference",
      to: [{ type: "speaker" }],
      validation: (r) => r.required(),
    }),
    defineField({ name: "edition", type: "reference", to: [{ type: "edition" }] }),
    defineField({
      name: "videoUrl",
      title: "Video URL",
      type: "url",
      description:
        "The talk's TED.com or YouTube link. YouTube links play inside the speaker's panel on the Speakers page. Leave empty until the talk is published.",
    }),
    defineField({
      name: "still",
      title: "Stage photo",
      type: "accessibleImage",
      description:
        "A photo of this talk being given, landscape. Shown beside the talk in the home page's past talks; until one is added, the speaker's portrait stands in.",
    }),
    defineField({
      name: "durationSeconds",
      title: "Duration (seconds)",
      type: "number",
      validation: (r) => r.integer().positive(),
    }),
    defineField({
      name: "topics",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "topic" }] })],
    }),
  ],
  preview: { select: { title: "title", subtitle: "speaker.name" } },
});

export const topic = defineType({
  name: "topic",
  title: "Topic",
  type: "document",
  icon: Tag,
  fields: [
    defineField({
      name: "label",
      type: "string",
      description: 'Listed on the home page under "What we program against".',
      validation: (r) => r.required(),
    }),
    slugField("label"),
  ],
  orderings: [{ title: "A–Z", name: "labelAsc", by: [{ field: "label", direction: "asc" }] }],
  preview: { select: { title: "label" } },
});

export const houseEvent = defineType({
  name: "houseEvent",
  title: "House event",
  type: "document",
  icon: CalendarDays,
  description: "Year-round programming — mixers, dinners, AMAs, salons, workshops.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({
      name: "tagline",
      type: "string",
      description: "One line, shown on cards.",
    }),
    defineField({
      name: "format",
      type: "string",
      options: {
        list: [
          { title: "Mixer", value: "mixer" },
          { title: "Founder Dinner", value: "founder-dinner" },
          { title: "AMA", value: "ama" },
          { title: "Salon", value: "salon" },
          { title: "Hackathon", value: "hackathon" },
          { title: "Workshop", value: "workshop" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "date", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "venue", type: "venue" }),
    defineField({
      name: "registrationUrl",
      title: "RSVP link",
      type: "url",
      description: "Luma or other ticketing URL.",
    }),
    defineField({
      name: "status",
      type: "string",
      options: {
        list: [
          { title: "Upcoming", value: "upcoming" },
          { title: "Past", value: "past" },
        ],
        layout: "radio",
      },
      description:
        "Events move to Past on the House page by themselves once their date has gone by. Set Past only to take one off the Upcoming list early.",
      initialValue: "upcoming",
      validation: (r) => r.required(),
    }),
    defineField({ name: "coverImage", title: "Cover image", type: "accessibleImage" }),
    defineField({
      name: "gallery",
      type: "array",
      of: [defineArrayMember({ type: "accessibleImage" })],
    }),
    defineField({
      name: "attendeeCount",
      title: "Attendee count",
      type: "number",
      validation: (r) => r.integer().min(0),
    }),
    defineField({
      name: "keyQuote",
      title: "Key quote",
      type: "text",
      rows: 2,
      description: "A standout line from the event, for the recap card.",
    }),
  ],
  orderings: [{ title: "Date", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date", media: "coverImage" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  icon: CircleHelp,
  fields: [
    defineField({
      name: "question",
      type: "string",
      description: "Shown on the FAQ page. Click it there to reveal the answer.",
      validation: (r) => r.required(),
    }),
    slugField("question"),
    defineField({
      name: "answer",
      type: "text",
      rows: 6,
      description: "Line breaks are kept as typed.",
      validation: (r) => r.required(),
    }),
    orderField,
  ],
  orderings: [{ title: "Page order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question", subtitle: "answer" } },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  icon: Users,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "headshot", type: "accessibleImage" }),
    defineField({
      name: "isLicensee",
      title: "TEDx licensee",
      type: "boolean",
      description: "Organizers who hold the TEDx licence — the distinction matters to TED.",
      initialValue: false,
    }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "headshot" } },
});

export const partner = defineType({
  name: "partner",
  title: "Partner",
  type: "document",
  icon: Handshake,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({
      name: "tier",
      type: "string",
      // No "Presenting" tier: TEDx rules forbid misrepresenting a sponsor's role,
      // and a sponsor presenting the event is exactly that.
      options: {
        list: [
          { title: "Supporting", value: "supporting" },
          { title: "Community", value: "community" },
          { title: "In-kind", value: "in-kind" },
        ],
      },
    }),
    defineField({ name: "logo", type: "accessibleImage" }),
    defineField({
      name: "logoOnDark",
      title: "Logo (for dark backgrounds)",
      type: "accessibleImage",
      description: "A white or single-colour version. The site is dark, so this is the one shown.",
    }),
    defineField({ name: "url", title: "Website", type: "url" }),
    defineField({
      name: "archived",
      type: "boolean",
      initialValue: false,
      description: "A past partner. Kept here for the record but taken off the Sponsor page.",
    }),
  ],
  preview: {
    select: { name: "name", tier: "tier", archived: "archived", media: "logo" },
    prepare: ({ name, tier, archived, media }) => ({
      title: name,
      subtitle: [archived && "Archived", tier].filter(Boolean).join(" · "),
      media,
    }),
  },
});
