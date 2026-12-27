# TEDxHarvardSquare — Design System

The rules that keep this site feeling like one piece of work. Read this before
designing or building any page or component. Tokens live in
`src/app/globals.css` (`@theme`); this file explains how to use them.

When this file and the code disagree, fix one of them in the same PR.

**Where things are written down.** This file holds the rules. `docs/PROGRESS.md`
→ Decisions holds who decided what and when. A comment at the top of each
component says why it is built the way it is. `npm run lint` rejects hand-typed
values and direct GSAP imports. The plans in `docs/*-PLAN.md` are history.

---

## 1. Principles

1. **Restraint is the brand.** The 3D work and the photography supply the
   energy. Everything around them — type, colour, layout — stays quiet.
2. **Typography carries the hierarchy.** Size, weight, and space do the work
   that boxes, borders, and colour do on lesser sites. No card-grid-by-default.
3. **Flagship and House have equal weight.** The annual conference and the
   year-round programme are both first-class. Neither is a footnote.
4. **Real or nothing.** Real photography, real people, real copy. A missing
   field renders as absence, never as a plausible fake. Placeholder people
   survive to production.
5. **Every page is sponsor-facing.** Assume a partner's brand team is reading.
   Precision over flourish; nothing broken, nothing cheap.

---

## 2. Brand

**Name:** `TEDxHarvardSquare` — one word, in running text. The programmes are
**Flagship** (the annual conference, numbered as **Edition 3** etc.) and
**House** (year-round events). Never "Community".

**Logo:** the TEDx wordmark lockup, set in **Helvetica Neue** — the only place
that face is used. Use the supplied artwork (white on dark, black on light);
never re-typeset, recolour, stretch, or animate it. SVG preferred.

**TEDx licence:** TED licenses the name and has strict rules on logo use,
sponsor recognition, and event naming. Anything touching the logo, sponsors,
or the event name must be checked against the current TEDx rules before it
ships. Rules already applied on the site (from ted.com/tedx/before-you-apply/tedx-rules,
"Web + Social"): no partner logos or names on the homepage, only on `/sponsor`;
partner logos smaller than the event lockup (32/40px vs 48px); the homepage
carries the required "What is TEDx?" text and a visible link to ted.com/tedx;
`/about` carries "About TEDx" and "About TED" word for word; the footer carries
the licence line. The required wording lives in `src/content/tedx.ts`. The Partner schema has no "Presenting" tier: TEDx rules forbid misrepresenting a sponsor's role.

---

## 3. Colour

TEDx red is the **only** chromatic value. Everything else is the neutral ink
ramp. Photography and the 3D scene are the only other sources of colour.

| Token | Hex | Role |
| --- | --- | --- |
| `brand` | `#EB0028` | TEDx red. Signal, not decoration. |
| `brand-dim` | `#B8001F` | Pressed/active states only. Never text. |
| `ink-950` (`background`) | `#08080A` | Page background. |
| `ink-900` / `ink-800` | `#0E0E11` / `#17171C` | Raised surfaces (dialogs, image wells). |
| `ink-700` (`rule`) | `#232329` | Outlines on controls, underlines on links, and the line between tappable rows (see section 5). |
| `ink-500` | `#5C5C68` | Borders on hover. Never text. |
| `ink-400` (`muted`) | `#85858F` | Secondary text, metadata. |
| `ink-300` / `ink-200` | `#ADADB6` / `#D2D2D8` | Supporting and body copy. |
| `ink-50` (`foreground`) | `#F7F7F9` | Primary text. |

### Contrast (measured, WCAG 2.2)

| Text | on `ink-950` | Allowed for |
| --- | --- | --- |
| `foreground`, `ink-200`, `ink-300` | 18.7 / 13.3 / 9.0 | All text |
| `muted` (`ink-400`) | 5.5 | All text |
| `brand` | **4.35** | **Large text only** — ≥ 24px, or ≥ 18.7px bold |
| `ink-500` and darker | ≤ 3.0 | Never text |

### Rules

- **Red text only at large sizes.** `text-brand` on `text-label`, `text-small`,
  or `text-body` fails AA. For small signals use a red *mark* (dot, rule,
  underline) beside `foreground` text instead. (Known violations — see
  `docs/PROGRESS.md`.)
- **One red moment per viewport.** If two things are red, neither is.
- Hover/focus colour changes must also meet contrast; the focus ring is the
  2px `brand` outline from `globals.css` (non-text, 3:1 is sufficient).
- **Black only.** Every page is on black (owner, 2026-10-12: white sections
  broke the feel; `/flagship` and `/sponsor` lost theirs). `Section tone="paper"`
  in `components/flagship/section.tsx` and `SquareLink tone="light"` still
  exist but nothing uses them; don't bring paper back without asking.
- No other hues, no gradients in UI. Tints come only from opacity on the ink
  ramp (`bg-white/8` glass, `backdrop:bg-ink-950/85`).

---

## 4. Typography

**Figtree** for everything on the site (`src/lib/fonts.ts`). **Helvetica Neue**
for the logo only.

| Token | Size (fluid) | Use |
| --- | --- | --- |
| `text-mega` | 72 → 288px | Home's one-line headline (`FitHeadline`); "Speakers" on Flagship from `md`. |
| `text-hero` | 48 → 152px | The one hero line per page. |
| `text-statement` | 40 → 116px | Large running statements: the motto, the theme, the venue and date, the years in "Over the years". |
| `text-display` | 36 → 72px | Page titles (`h1` on inner pages). |
| `text-title` | 28 → 44px | Section titles, dialog names. |
| `text-heading` | 20 → 24px | Item titles: speakers, questions. |
| `text-lead` | 18 → 22px | Intros, talk titles in detail views. |
| `text-body` | 16px | Body copy. |
| `text-small` | 14px | Captions, secondary actions. |
| `text-label` | 12px, +0.12em, uppercase | Legal pages' date line only. Never job titles or labels around a name. |

- Weights: `font-medium` for headings, regular for everything else. No bold
  body copy, no italics except in quoted titles.
- Capitals: the date and venue at the top of Flagship, `text-body` at regular
  weight (owner). They stand alone in the corner, so they are no eyebrow.
- One `h1` per page. Headings use `text-balance`.
- Prose measure ≤ ~70 characters (`max-w-3xl`).
- **No arbitrary values** (`text-[17px]`). Missing a size? Add it to the ramp.

---

## 5. Layout & spacing

- **Gutters:** `px-6` (24px) on every page, at every width. The header uses the same gutter so the lockup lines up with page content.
- **Inner page header:** `pt-40 md:pt-56`, `h1` → lead (no eyebrow), then
  `mb-20 md:mb-28` before content.
- **Sections:** `py-section` (96px, 160px from `md`), or `pt-`/`pb-section` where
  only one side needs it. Separated by that space and nothing else.
- **Chapters on Flagship:** `pt-chapter` (176px, 288px from `md`) into "Over the
  years" and "The people in the room"; the same total sits above Speakers. "The
  day" (Ideas from outside your field, More than talks, Someone to build with)
  is **one section**: don't separate its three parts (owner, 2026-12-26).
- **Neighbouring sections should not look alike** (owner, same day: Flagship felt
  repetitive in type and image). Before adding one, look at what is above and
  below it, on a phone too. If both are a photo with a title under it, change
  one: type alone, a photo off the edge, the heading before the photo.
- **One inner edge:** in a 12-column row that splits in half, the right side
  starts at column 7.
- **Widths:** headers `max-w-4xl`, lists `max-w-5xl`, prose `max-w-3xl`.
- **Grids:** 1 → 2 (`sm`) → 3 (`lg`) columns; `gap-x-8 gap-y-16`. Use a grid
  only when items are genuinely parallel (a lineup); otherwise, a list.
- **Lines have to earn their place** (owner, 2026-12-26: too many read as
  AI-made, but keep them where there is a reason). Use one only between rows
  that open or link across their full width with an icon at the far end: FAQ
  questions, House events, the links in "The people in the room". There it shows where
  one target ends and carries the eye to the icon. Set it with `divide-y
  divide-rule`: between rows, never above the first or below the last.
  Never between sections, footer columns, facts, or rows that already start with
  a photo or are set in very large type (past editions, the menu). Space does that.
- **No filler copy** (owner, same day). A heading does not need a sentence under
  it. Keep a line only if it tells the reader something the page does not
  already say (a date, a place, who, what happens next); never repeat another
  page's words. If a section only holds filler, drop the section.
- **Count the layers.** A first screen is one title and at most one sentence,
  then the action. Two sizes of text under a title is one too many (owner,
  2026-12-26, on Speakers).

---

## 6. Imagery

- **Real event photography only.** Stage photos lead; audience photos support.
- **Never the same photo twice.** Pages without their own photos in Studio draw
  from `src/content/event-photos.ts`; each frame there is used once.
- **Cropping:** every photo keeps its Studio hotspot in view through
  `objectPosition` (`lib/object-position.ts`), never a formula in the component.
  Without a hotspot, photos rest at the middle and portraits a little higher.
- **Speaker portraits:** 4:5, `object-cover`, **greyscale → colour** on
  hover/focus. Consistent crop, face in the upper third.
- **Hero sequence:** exactly **six landscape** photos (the scroll timing and
  frame width are tuned for this). Managed in Studio → Home page.
- **Sponsor logos:** use the `logoOnDark` (white) variant on this site.
- **Alt text** (required on every image):
  - Photos — describe what is visible and what is happening, one sentence.
    Don't name people unless the image is about that person; don't guess
    emotions or identities.
  - Portraits — `Portrait of {Name}`.
  - Logos — `{Name} logo`.
  - Purely decorative — empty alt, and only then.

---

## 7. Motion

- GSAP only, imported from `@/lib/gsap`. Reach for `<Reveal>` and
  `<SplitReveal>` before writing a bespoke tween.
- **Durations:** `hover` 0.15s (CSS hovers) · `fast` 0.3s (toggles, the menu) ·
  `base` 0.6s (entrances, panels) · `slow` 1.2s (hero moments, cross-fades). In
  CSS: `duration-hover` and so on; in GSAP: `timing.duration`. **Easing:** `power3.out` default,
  `expo.out` for arrivals, `power2.inOut` for open/close.
- Motion should suggest, not shove: entrance travel ≤ 24px.
- **Dots are home's loudest voice.** Other pages that use the page-wide
  `DotField` pass `strength` below 1 (Flagship: 0.8). Only Home and Flagship run
  the field; on Speakers the dots are the faces. Behind text it stays faint: it
  belongs in the gaps between sections.
- **One scroll-driven set piece per page** (the home hero is the only pinned
  sequence today). Everything else reveals once and stays still.
- **The background can tell the story.** On Flagship each section names a
  `data-dot-scene` and the one dot field moves between them as you scroll:
  frays, rests for the speakers, comes apart around the topics, gathers, and is
  in order at the close. It sets sections apart without lines. Text over it
  carries `data-dot-clear`. It fades out above the footer's own glow.
- **Airy over packed.** Flagship tried a packed bento and the owner found it
  stuffed: tiles need open space between them, facts sit in open space, not on a
  surface, and big type never stacks straight under the hero's big type.
- Animate `transform` and `opacity`; height only for disclosure (accordion).
- **`prefers-reduced-motion` is mandatory:** skip creating tweens; content
  must be fully visible without JS.

---

## 8. Components

| Component | Where | Notes |
| --- | --- | --- |
| `Nav` | `components/site/nav.tsx` (render via `SiteNav`) | Lockup left (on phones it fades out once the page scrolls, so no text runs through it), glass pill right (Flagship · House · Speakers + menu). Lockup and pill turn dark over sections tagged `data-nav-theme="light"`. Full-screen menu wipes down: photo left (per-link on hover, set in Studio → Site settings → Menu images), large key pages, small secondary pages. |
| `SiteFooter` | `components/site/site-footer.tsx` | One row: sign-up (early access + Substack) beside four link columns (Programs, Organization, Follow, Policies). Then Cambridge clock / back to top / ©, the TEDx licence line (required wording), and the lockup at 85% width over `FooterGlow` — a 2D-canvas red halftone that rises from the bottom, hints up toward the links, and swells under the pointer. No divider lines. Render on every page after `</main>`. |
| `GlassButton` | `components/ui/glass-button.tsx` | Only over the WebGL layer. |
| `Reveal` / `SplitReveal` | `components/motion/` | Default entrances. |
| `Photo` | `components/ui/photo.tsx` | Any still photograph: a square frame, cropped to its hotspot. Shape it with `className` (`aspect-4/5`). |
| `SquareLink` | `components/ui/square-link.tsx` | The site's button. One solid button per section; the rest `variant="secondary"`. |
| `TextLink` | `components/ui/text-link.tsx` | The second choice beside a `SquareLink`, or the one action in a quiet row. Tall enough to tap. |
| `SpeakerArchive` | `components/speakers/` | Every edition on one page. Each opens on its theme and year as one line, with no list of facts. In the dialog: name large (one line when it fits), title, links as buttons, then talk, summary and bio. Every portrait is the same size, so nobody looks more important (owner, 2026-12-26): two columns on phones, three from `md`, the second set lower. Flagship uses the same `SpeakerCard` on phones. A card is a name and a talk, nothing else. Performers are credited under the lineup. Detail panel (`useSpeakerDialog`) with YouTube embed, prev/next (and ← →) through the whole archive, `#slug` deep links. |
| `useSpeakerDialog` | `components/speakers/speaker-dialog.tsx` | The one speaker panel, for any page that lists speakers. It closes back to the page it opened on, at the same scroll position (owner, 2026-12-26). The panel, its backdrop and the photo fade in together. |
| `EditionList` | `components/flagship/` | "Over the years": type alone, the year large in grey like the one beside Speakers. |
| `Connections` | `components/flagship/` | "The people in the room": the photo off the left edge, then full-width link rows. On phones the heading comes before the photo. |
| `PhotoHero` | `components/site/` | First screen of Sponsor and About: title top left (`text-hero` on phones, `text-display` from `md`: a full sentence at hero size is too much on a desktop) with its action, and a photo low on the right that fades to black toward the words. Home and Flagship set their titles at the bottom; the opposite corner marks a page beneath them, as on Speakers. Use it for any new supporting page. |
| `FacesInDots` | `components/speakers/` | The newest lineup's faces in soft, coarse red dots, one at a time, equal turns, low on the right of the Speakers hero and fading out toward the title. |
| `SpeakerTags` | `components/speakers/` | Year, "Artist" and the talk's first topic, as small tags in the corner of a speaker's portrait. The only tags on the site. |
| `PrintedPortrait` | `components/speakers/` | Speaker portrait that arrives as red halftone and develops into the photo, scrubbed by scroll. Faces are never hidden behind a hover. Not mounted under reduced motion. |
| `FaqAccordion` | `components/faq/` | Numbered, independent items; an open item's number and question brighten. Closed answers are `inert`. |

Shared patterns:

- **Numbered sections** (questions): a two-digit number (`01`, `02`) in place
  of tabs or pills. Editions carry no number of their own on `/speakers`.
- **Never draw numbers in dots.** The owner had the dot-drawn edition numbers
  removed (2026-12-26) and does not want them back. Dots are texture and
  portraits, never lettering.
- **Link buttons** under a speaker's name (`SpeakerLinks`): square like
  `SquareLink`, the first solid, the rest outlined.
- **Inline links:** `link-underline`: a quiet underline that turns `brand` on
  hover. Add `decoration-ink-500` or `-600` where it needs to stand out more.
- **Dot surfaces** share their arithmetic (`lib/dot-math.ts`), drawing
  (`lib/dot-batch.ts`) and pointer trail (`lib/pointer-trail.ts`). Don't copy
  those into a component.
- **Dialogs:** native `<dialog>`, `ink-900` panel, `border-rule`, close on
  button, Escape, and backdrop click. From `md` up the panel is one fixed size
  (`max-w-5xl`, `max-h-dialog`): media pinned left, text scrolling inside its
  own column (`overscroll-contain`), never the page. The page behind is locked
  (`html:has(dialog[open])` in `globals.css`). Below `md` they become a
  full-screen sheet that slides up; the sheet's body scrolls, the close button
  and footer stay put.

---

## 9. Voice

- Confident, plain, specific. Short sentences. No hype words ("revolutionary",
  "world-class"), no exclamation marks.
- **No eyebrows.** No small uppercase kicker above a heading, with or without
  a red dot: the owner reads it as a generic-AI tell. Let the heading stand alone.
- Numbers as figures: "Edition 3", "300+ founders".

---

## 10. Ship checklist (every page)

- [ ] Uses only ramp tokens, `py-section` and shared components; `npm run lint` passes.
- [ ] No section looks like the one above or below it, on a phone too.
- [ ] Contrast passes (no small red text).
- [ ] Every image has correct alt text.
- [ ] Keyboard: every control reachable, visible focus, dialogs trap and restore focus.
- [ ] Reduced motion: no tweens created, nothing left hidden.
- [ ] Works at 375px and 1440px+.
- [ ] Content comes from `@/content` (Sanity); empty fields render as absence.
- [ ] Page has a unique `title` and `description`.
- [ ] Checked in the browser, not just built.
