# Progress log

Where the build stands, what was decided, and what's next. **Start every new
Claude session by reading this file** (it is not auto-loaded, to keep token
use down). Add a dated entry at the end of each session; keep entries short.

---

## Standing rules

- **The live domain is on Vercel** (switched 2026-10-08). `main` deploys
  straight to https://www.tedxharvardsquare.org, so every merge is public.
  DNS lives in Squarespace Domains; only the owner edits it.
- Every change goes through a branch + PR; the owner approves merges.
- Design rules live in `DESIGN.md`; project/code rules in `CLAUDE.md`.

---

## Current state (2026-10-09)

**Live:** https://www.tedxharvardsquare.org — Studio at `/studio`. The bare
domain 308s to `www`. https://tedxharvardsquare.vercel.app still works but is
noindexed.

| Area | State |
| --- | --- |
| Pages | Home (dot system), `/flagship`, `/house`, `/speakers`, `/faq`, `/about`, `/sponsor` (Partners), `/privacy`, `/terms`, `/code-of-conduct`, `/accessibility`, `/studio` |
| Content | All in Sanity — see CLAUDE.md "Content status" |
| Nav | Bar: Flagship · House · Speakers + menu. Menu: Flagship · House · Speakers · Sponsor, then About · FAQ · Contact. Every menu link now has a page |

### Infrastructure

- **GitHub:** `Michael-pg/tedxharvardsquare`, `main` is production.
- **Vercel:** one project, `tedxharvardsquare` (duplicate deleted). Framework
  pinned in `vercel.json`. Every PR gets a preview (behind Vercel login).
- **Domain:** registered at Squarespace Domains (Google Cloud nameservers).
  `A @ 216.198.79.1`, `CNAME www 4ae0d81435edaa9c.vercel-dns-017.com`. MX is
  Google Workspace; leave it alone. Vercel plan: Hobby until ticket sales are
  added, then Pro.
- **Sanity:** project `k0dqlqmb`, dataset `production`. CORS allows
  `localhost:3000`, `localhost:3333`, the Vercel production URL, and both
  `tedxharvardsquare.org` origins (credentials). Wildcard for
  preview URLs deliberately **not** added (security).
- **MCP servers** (`.mcp.json`): next-devtools, vercel, sanity, motion. Vercel
  and Sanity need a one-time OAuth sign-in per machine.
- **Webflow MCP** (claude.ai connector): read access to the old site. A full
  CMS + page snapshot is in the gitignored `research/webflow-export/`.

### This machine's setup (MacBook, user `mpg`)

Node 24 LTS and `gh` live in `~/.local/bin` (on PATH via `~/.zshrc`). Git is
logged in through `gh`. Vercel and Sanity CLIs are logged in and the repo is
linked (`.vercel/`, `.env.local` — both gitignored). GSAP skills are installed
user-wide in `~/.claude/skills/`.

---

## Decisions

| Date | Decision |
| --- | --- |
| 2026-09-24 | Sanity Studio embedded at `/studio` (one repo, one deploy) rather than standalone. |
| 2026-09-24 | Year-round programme is called **House**, never "Community". |
| 2026-09-24 | **Figtree** is the site typeface; **Helvetica Neue** is for the logo only. |
| 2026-09-24 | Only the 3 live Webflow sponsors migrated; archived sponsors/FAQs left behind. |
| 2026-09-24 | The 2027 edition is in **Boston**. Feb 21 2026 edition: Arrow Street Arts. The earlier edition: April 2025. |
| 2026-09-25 | **Edition numbering corrected by the owner:** 1 = April 2025, 2 = Feb 21 2026, 3 = Against Entropy (2027). Owner corrected the `number` fields in Studio the same day. |
| 2026-09-25 | Edition 3 venue is **Arrow Street Arts** (owner). Supersedes "Boston". |
| 2026-09-24 | Performers are stored as speakers (`kind: performer`). Since 2026-10-09 `/speakers` credits them in one line under their edition ("Also on stage") rather than giving them portraits. |
| 2026-10-08 | **Domain switched from Webflow to Vercel**, `www` primary. Webflow's "Apply to speak" (Tally) and "Join our community" (Linktree) buttons dropped. Webflow `/schedule` unpublished; ours redirects to `/flagship`. Legal review of `/privacy` and `/terms` signed off. Stay on Vercel Hobby until tickets. |
| 2026-10-09 | **Edition 3 date: February 20, 2027** (owner). Set in Studio. |
| 2026-10-09 | **Dot canvases never allocate per frame.** Draw through `createDotBatch` (`src/lib/dot-batch.ts`), never a fresh `Path2D`: per-frame `Path2D`s grew a Chrome tab to 9 GB and crashed it. Always-running fields redraw at most ~60 fps (`MIN_FRAME_MS`). |
| 2026-10-09 | ~~**Flagship photo plate is quiet:** oval fade, no hover; the scroll is its only motion. The home Flagship section is a pocket in the dot field, which returns behind the past talks (no labels or edition numbering between them).~~ Superseded 2026-10-12, below. |
| 2026-10-09 | **`/speakers` is one page**, every edition as a numbered section (no year tabs or pills). Portraits develop from red halftone on scroll; faces are never hidden behind a hover. |
| 2026-10-09 | **No eyebrows, anywhere** (owner): no small uppercase kicker above a heading, with or without a red dot. Reads as a generic-AI tell. Recorded in `DESIGN.md` §9. |
| 2026-10-09 | **Dot field stays scarce** (owner: tasteful, not everywhere). ~~`/speakers` uses it only in the opening, stopping above the archive~~ (superseded 2026-12-26, below); `/faq` has none. |
| 2026-10-09 | **`/flagship` rebuilt in six beats** (after Digital Design Days Milano): poster hero, theme, colour photo collage, speakers as large names, venue full bleed, topics marquee, tickets. Photos on this page are in colour. Why attend / audience / program / close dropped; their Studio fields are hidden, not deleted. |
| 2026-10-09 | **Split text fades up, never masked** (owner). `SplitReveal` has no mask: sliding up through one cut off ascenders and descenders until the text landed. The `js` class is set by an inline script in `<head>`, not `next/script`, so animated text never flashes before hiding. |
| 2026-10-12 | **Home hero edition line is the edition and the date** ("Edition 03 · Feb 20, 2027"), at `text-heading`; no venue (owner). The Flagship section below carries the venue. |
| 2026-10-12 | **Home loader** (owner): black, a hairline and 000→100 counter while the dots gather (3.4s), then the headline word by word, the rest of the hero, the nav. Plays in full on landing after **30+ minutes** away from the site; a reload or a return while browsing shows the page settled. Never a shortened version. Timing in `src/lib/intro.ts`. |
| 2026-10-12 | **`/flagship` hero leads with "Flagship"** (owner): huge, white, with the theme beneath at `text-statement`. The home hero already leads with the theme, so the two pages must not echo each other. Top left is only the date and venue, quiet (`text-lead`); no edition number in the hero. The theme statement sits bottom right, opposite the button. |
| 2026-10-12 | **Home hero buttons: Subscribe, then Explore Flagship** (→ `/flagship`), replacing "Past talks" (owner). |
| 2026-10-12 | **Home Flagship photo develops like the speaker portraits** (owner): red halftone print → black-and-white photo on scroll; afterwards the pointer brushes the print back along a small trail. No red plate. The section is no longer a pocket in the dot field; the field runs through into the past talks, with pockets around the copy and photo only, at 25% strength (`data-dot-dim`, owner: too loud at full), easing back to full over a third of a screen. |
| 2026-10-12 | **Motion over scores** (owner): keep the animation and the look; a little load time is fine. Performance work must look identical, keep scrolling smooth and never crash. Don't cut frame rates or simplify motion to hit Lighthouse ≥ 90. |
| 2026-10-12 | **Flagship "Over the years"** (owner): past editions ~~as a row of drawers~~ (a list since later the same day, above) on `/flagship` (`#editions`), not a page, not in the menu. The Oct 2024 TEDxLive is left out. No attendance figures until there's a real count. Plan: `docs/FLAGSHIP-PLAN.md`. |
| 2026-10-12 | **`/flagship` tightened, all black** (owner). Hero → theme statement with the invitation beneath → **Why come** (the value prop: the three Studio reasons, formerly hidden "Why attend", each a straight 4:3 photo with a numbered title and line). The tilted collage and the three questions are gone (Studio fields hidden, not deleted). Speakers now start ~3 screens down at 1440×900 instead of ~6. No paper (white) sections on the page: Tickets is on black. Section titles below Speakers are `text-display`, not `text-mega`; Speakers and the venue keep their size. The venue print no longer slides sideways in bands; it develops straight into the photo, like every other photograph. **Over the years** is a short list (a row per edition: number, photo, theme, date · venue, who spoke, Watch the talks) instead of drawers. |
| 2026-10-12 | **`/sponsor` all black, pitch with photos, partners bigger** (owner). The pitch is no longer on paper; each paragraph sits beside a photo (new Studio field Sponsor page → **Pitch photos**, 2 max; until filled, the home hero's audience and raised-hands frames stand in). Partners get an "Our partners" heading and a cell each between hairlines. Logos stay inside the TEDx cap: smaller than the header lockup (142×48), so at most 136×44. |
| 2026-10-12 | **Flagship "The day"** (owner; plan in `docs/FLAGSHIP-FLOW-PLAN.md`, step 1 of 3). Replaces the statement and Why come: straight after the hero, the three reasons as photos zigzag down the page, each titled beneath (no numbers) with one fact across open space: date and venue, who comes, and last time ("Nearly 400 in the room at Arrow Street Arts in February 2026. It sold out.") with the ask. Went through a packed bento first; owner found it heavy and stuffed. The theme statement is off the page (owner: not working under the hero; Studio field hidden). The hero's dot field runs on behind The day at 35% and stops at Speakers. Copy tightened in Studio by Claude (owner OK'd). Feb 2026: **375 attended, sold out** (owner: "nearly 400, 375 or so"); the site rounds crowds. New edition field **Sold out**; "Who's in the room" shown again. |
| 2026-10-12 | **Flagship step 2** (owner): Topics is a single moving band between Speakers and the venue, between hairlines, no visible heading (sr-only "Topics") and no intro line. The Tickets section is gone; its copy and buttons sit in the venue section under the address, after a hairline. A standalone Tickets section only appears if the venue is unknown. |
| 2026-10-12 | **Flagship step 3** (owner): Over the years rows are compact (small photo, theme, one line of date · venue · talks · crowd · sold out, Watch the talks; no edition numbers or speaker names). The page closes on a full-screen ask: the date set large, theme and venue, Get early access, with the dot field coming back behind it (new `data-dot-return` in `DotField`) and fading out above the footer's glow. |
| 2026-10-15 | **Pages in Studio** (owner: marketing edits copy as they scroll). Studio opens with **Pages**: one singleton per page (Home, Flagship, House, Speakers, Sponsor, About, FAQ), fields grouped in scroll order: headings, intros, button labels, search descriptions. The footer sign-up copy is in Site settings → Footer. Defaults live in `src/content/page-copy.ts`; an empty field falls back to them. `getPageCopy(id)` reads them. The mission statement moved from Site settings to Pages → Home → Motto; About has its own intro. TEDx-licence text (What is TEDx, About TEDx/TED, the footer line, the sponsor note) stays in code. Seeded by `scripts/seed-page-copy.ts` (safe to re-run). Mailchimp early-access list dropped the same day; Get early access goes to Substack. |
| 2026-12-26 | **One system for the December updates (#83 to #97)** (owner). No redesign. New shared pieces: `Photo`, `objectPosition` for every crop, `lib/dot-math.ts`, `link-underline`, the `py-section` and `pt-chapter` spaces. The `duration-*` classes now work; hovers keep the 0.15s they really ran at, as `duration-hover`. Lint rejects hand-typed values and direct GSAP imports. `DESIGN.md` covers the new components and rules. Also: the gap above "Over the years" on tablets is 64px shorter, matching the others; the home headline fits its line under reduced motion; the FAQ email address no longer runs off a tablet screen. |
| 2026-12-26 | **Flagship: the lower sections separate** (owner: repetitive in type and image; light, tasteful separation; solid spacing). The three reasons are one section and stay as they were. "Over the years" is type alone: the year large in grey, as beside Speakers, the theme and a text link opposite, no photos. "The people in the room": the photo runs off the left edge, and on phones the heading comes before it. Both start their right-hand side at column 7. The gap into each is now 288px on desktop and 176px on phones, matching the one above Speakers. | Live (#97). |
| 2026-12-26 | **2027 lineup is live** (owner: already announced). Seven speakers and two artists. New kind **Artist**: a portrait and page like a speaker, labelled Artist; performers stay one line. New speaker fields: short bio, disclaimer, pronouns, how to say the name, based in, fun fact, photo credit; talks gain **Working title**, shown beside the title until turned off. The home page's talk count covers past editions only. |
| 2026-12-26 | **Home hero button says "Get tickets"** (owner), no longer "Early Access"; it still opens the edition's ticket link. |
| 2026-12-26 | **`/speakers` redesigned** (owner: stacked text on phones, read as AI layout; wanted the dots on scroll). The dot field runs the whole page. **No numbers drawn in dots, ever** (owner, same day): the effect and its code are gone. Large and small portraits instead of an even grid; a card is a name and a talk. No uppercase labels on the cards, the dialog or the speaker pages; pronunciation, pronouns and city are one line under the name. |
| 2026-12-26 | **The header logo leaves on scroll, on phones** (owner: it collided with the page title). It returns at the top of the page and when the menu opens. Desktop is unchanged. |
| 2026-12-26 | **Flagship says the date once at the top** (owner). Hero date and venue are small, in capitals at regular weight (first shipped bold; the owner meant all caps). The three reasons below are a title and one paragraph each: the date, "who comes" line, "Nearly 400" and the extra Get tickets button are gone from them. The audience field is hidden, not deleted. |
| 2026-12-26 | **Equal speakers, a background that follows the story** (owner). Speakers page: all portraits one size in offset columns. Flagship on phones uses the same cards instead of the small list. The topic line is larger on phones (`text-statement`), with equal space above and below. The dot field now runs the length of Flagship and changes section by section (`data-dot-scene`), from fraying to order at the close. Speakers on Flagship open the same dialog as on Speakers, and closing it returns to Flagship (it used to open a separate page that only led back to Speakers). |
| 2026-12-26 | **Speaker details, Speakers hero, photo-led sub-pages** (owner). Panel and own page: first name over last name, links as buttons straight under it, larger talk and bio, the year alone under the job title; pronunciation, pronouns, city and fun fact no longer shown (fields hidden in Studio, answers kept). Speakers opens on the lineup's faces in dots with the title and one sentence (new Studio field); a first pass had two layers of text and was cut (owner: too many). Editions open on theme and year in one line. Sponsor and About open on `PhotoHero`. The page-wide dot field is off Speakers again: with the faces and developing portraits it was a third dot effect. |
| 2026-12-26 | **Speaker names, tags, and the Speakers hero** (owner). A name stays on one line when it fits. The year, "Artist" and the talk's first topic (Studio: Talk → Topics; hidden while empty) are tags on the portrait, not a line under the name. On Speakers the title sits top left, the opposite corner from Flagship's, to mark a page beneath it; the dotted faces sit low on the right, softer, fading out toward the title, and change every 2.8 s. The dialog, its backdrop and its photo fade in together at every size (it used to slide up on phones, and read as a jump). |
| 2026-12-26 | **Sponsor and About titles sit top left, like Speakers** (owner agreed): the corner opposite Home and Flagship marks a page beneath them. The photo fades to black toward the title. About's intro is one sentence; the license wording it dropped is already in the footer. |
| 2026-12-26 | **First topic tags set in Studio** (owner OK'd): Akonkwa Mubagwa, Caroline Petit, Eli Vazquez, Meena Thever, Ugochi Okoroafor-Ridgway. Later the same day (owner: infer them): David Drury, Leadership Resilience; Shreya Ishita, AI Ethics. Shreya's bio no longer names an employer, as they asked. |
| 2026-12-26 | **Fewer lines, no filler copy, site-wide** (owner: too many lines, reads as AI; prefers white space, but keep lines that have a reason). Rules stay only between full-width tappable rows: FAQ questions, House events, the links in "The people in the room". Gone everywhere else, menu and footer included. Cut: the intros on Speakers, FAQ, Over the years and Our partners; the blurbs in "The people in the room"; House's "What House is" text and closing ask (its buttons now sit under Upcoming); About's repeat of the home motto and its "Two ways" section (now two links); the talk count on Home; the footer's "Stay in the room." Their Studio fields are hidden, not deleted. Rules in `DESIGN.md`, section 5. |
| 2026-12-26 | **Flagship venue on phones and upright tablets** (owner: looked odd). The photo is a wide frame above the text, not a full-screen crop of the ceiling. Get tickets is the only button; Maps and Questions are text links (`TextLink`), at every width. |
| 2026-12-26 | **Site check fixes** (owner). Topics Space Frontiers and Precision Psychiatry deleted in Studio. Privacy no longer mentions early access. The footer year follows Cambridge time and corrects itself on cached pages. The talk field "Premise" is labelled "Talk summary" in Studio; it shows on the speaker page and panel only when filled. Artists (Deniz, Pamela) show no talk title, only "Artist": the query drops any talk Studio holds for them. |
| 2026-12-26 | **Photos no longer repeat** on `/sponsor`, `/house` and `/about` (owner). They use 12 new frames from the photographer's Feb 2026 Drive folder, kept in `public/photos/2026` and listed in `src/content/event-photos.ts`. Studio's Pitch photos and House event photos still win when filled. |
| 2026-12-26 | **Home statement reveals sooner on phones** (owner: the fade took too long; it must be revealed at half the screen height). It starts as the statement enters the screen (90%) and lands by mid-screen. Desktop is unchanged. Reduced motion now shows it at once. |
| 2026-10-08 | **Google Analytics 4** (`G-MP9EG22C1W`, property run by Nana on marketing) on the live domain only, not in `/studio`. No cookie banner (owner); `/privacy` discloses it. |

---

## Owner to-do (as of 2026-10-09)

Everything waiting on the owner, in one place. Tick items off here as they land.

**In Studio (`/studio`)**
- [ ] **Talk stage photos**: Talk → Stage photo, landscape, with alt text. 4 of 21 done (the featured four, 2026-10-06); the rest show the speaker portrait if featured.
- [ ] **Talk videos still missing**: Carlos Gascón Alvarez, Ceren Koca, Alissa M. Kleinnijenhuis (not on YouTube as of 2026-10-06). Mariam Khayretdinova (2025) has no talk record at all.
- [x] ~~**Flagship collage photos**~~: the collage is gone (2026-10-12). Instead, check the three **Why come** reasons and their photos (Against Entropy → Flagship page → Why come).
- [ ] Review Claude's Flagship copy: the venue note ("A short walk from Harvard station on the Red Line"). (The Topics line is gone, 2026-10-12.)
- [ ] Against Entropy → Flagship page: **What's included** (until filled, Tickets says they're not on sale yet) and **Speakers note** (e.g. "Lineup announced in December").
- [x] Add 2027 speakers to the edition when announced: the Flagship page swaps its coming-soon tiles for their portraits by itself. Done 2026-12-26.
- [ ] Four 2027 titles are marked **Working title** (Shreya Ishita, Ugochi Okoroafor-Ridgway, Deniz Kaptan, Pamela Malkoff): turn it off on each Talk once final.
- [x] Against Entropy → **Date**: February 20, 2027 (set 2026-10-09).
- [x] Home page → **Flagship photo**: the wide Feb 2026 stage shot (set 2026-10-09). Swap in Studio if a better one turns up; keep it out of the photo strip so it never appears twice.
- [ ] Optional: Site settings → Mission statement, drop the em dash.
- [x] Edition themes and dates (owner, 2026-10-12): Edition 1 "Hope for All of Mankind", April 26, 2025; Edition 2 "The Future We Choose". Set in Studio.
- [x] Edition 1 venue: **The Engine**, 750 Main St, Cambridge (owner, 2026-10-12; address per Google Maps). Replaces "DX, 33 Dunster St", which came from TED's listing.
- [ ] **Over the years photos** (each past edition → Details → Poster): **filler for now** (Edition 1: the gallery-room talk `IMG_9825`, year unconfirmed; Edition 2: the wheelchair/raised-hands stage shot, also a home hero frame). Owner to swap in real picks. Optional: a Recap line on the Over the years tab.
- [x] Rosa Jacobs' title now "Songwriter / Musician"; **Gustavo** Luna (owner) — name fixed, slug left as `gustav-luna` so the link doesn't break (2026-10-12).
- [ ] Job titles for the ten 2025 speakers (blank in Webflow too). TED's April 2025 listing (ted.com/tedx/events/59961) has one-line bios for eight of them.
- [ ] Confirm the Arrow Street Arts white logo (inferred from Webflow's "Mask group-2").
- [ ] Optional: Sponsor page → **Pitch photos** (two, colour; two Feb 2026 frames stand in until set).
- [ ] **Photos still repeated because they are set in Studio:** the menu images (4 of 5), Edition 2's Poster, and Against Entropy's Audience photo and "Someone to build with" photo. Replacements are picked (2026-12-26 photo pack), plus stage photos for the 8 talks of 2026 without one.
- [ ] Confirm the Feb 2026 attendance (375 in Studio, shown as "Nearly 400"). Swap in the exact count if you have it.
- [ ] Media library: 12 unused past-sponsor logos (uploaded 2026-09-25, not on the site). Delete, or ask Claude to.
- [ ] Real content for House events, team, and past-edition themes (no placeholders). TED expects core team names and backgrounds on the site; an `/about` team section is ready to build once they exist.
- [ ] Invite marketing editors: sanity.io/manage → Members → Editor.

**Analytics**
- [ ] Ask Nana to add you to the GA4 property (Admin → Property access management).
- [ ] Legal reviewer to see the new analytics wording on `/privacy` (Oct 8).

**Vercel**
- [ ] Turn on Speed Insights: Vercel → project `tedxharvardsquare` → Speed Insights → Enable. The code is in (PR "Speed Insights"); it reports nothing until enabled. Hobby includes a limited monthly allowance of data points.

**Accessibility (needs a person, not a script)**
- [ ] Talk videos: check each YouTube video has accurate captions (WCAG 1.2.2). Auto-captions need correcting, especially names.
- [ ] One pass with a real screen reader (VoiceOver on iPhone and Mac): menu, speakers dialog, FAQ.

**Domain cutover follow-up**
- [ ] **Search Console:** submit `https://www.tedxharvardsquare.org/sitemap.xml`.
- [ ] **Oct 13:** delete the `_webflow` TXT record in Squarespace and cancel Webflow hosting (renews Oct 14). Until then, rollback = put back `A @ 198.202.211.1` and `CNAME www cdn.webflow.com`.
- [x] Merge PR #38 (site-verification token typo) (merged 2026-10-08).

**Decisions**
- [ ] House naming and weight on `/home2` (vs CLAUDE.md / DESIGN.md).
- [ ] Logo: no SVG exists; PNGs in `public/brand/` stand in.

**Tooling (one-time, per machine)**
- [ ] GitHub: make the CI check "Lint, typecheck, build" required on `main` (Settings → Branches).
- [ ] Vercel MCP sign-in (`/mcp` in an interactive `claude` session).
- [ ] Let Claude write to Sanity and merge docs PRs without prompts: auto mode blocked partner creation and a docs merge on 2026-09-25 even after chat approval. Add allow rules in settings, or approve from an interactive session.

Resolved: the FAQ "How do I get there?" answer describes Arrow Street Arts, which is the 2027 venue too, so it is correct again.

---

## Known issues

None open. (Small red text failing WCAG AA was fixed in the `/speakers` and
`/faq` redesign, PR #49: the red labels are gone and hovers go to
`foreground`. No red text remains below 24px.)

---

## Next up (suggested order)

1. Sponsor packages/tiers on `/sponsor`, if the organizers want them public (the pitch is live).
2. Team section on `/about` once the organizers send names and bios.
3. Program page for the Flagship (its "Explore the program" button appears once Studio has the link).
4. Performance and accessibility pass (round 1 and dot field done 2026-10-12; Speed Insights added; keyboard/focus audit done) (Lighthouse ≥ 90, WCAG 2.2 AA); Vercel Speed Insights.

---

## Session log

### 2026-09-24 — setup, CMS, Webflow migration

Set up the machine (git, gh, Node), cloned the repo, connected GitHub, Vercel,
Sanity. PRs: #1 Next 16.3.6 security update · #2 MCP connections · #3 fix
production 404 (framework preset) · #4 Sanity CMS + embedded Studio · #5
silence R3F `THREE.Clock` warning · #6 GSAP skills install docs · #7 Webflow
migration (Speakers archive, FAQ, House, home photography). Deleted duplicate
Vercel project. Imported Webflow CMS into Sanity. Wrote `DESIGN.md` and this log. Nav now uses the official lockup (PNG stand-in).

**Token notes:** the costliest things were screenshots, reading whole web
pages, and very large tool results (the Webflow guide). One task per chat;
say "skip screenshots" when visual checks aren't needed.

### 2026-09-25 — header and menu

Split the header: larger lockup on the left (swaps white/black over
`data-nav-theme="light"` sections), glass pill on the right. New full-screen
menu with a wipe-down entrance and per-link hover photos. Dropped Past
Editions, Volunteer, Apply to Speak. Menu photos are a new optional Studio
field (Site settings → Menu images); until filled they borrow the home hero
photos.

### 2026-09-25 — Studio labels for marketing editors

Every field editors touch now says where it shows on the site. Site settings
is split into tabs (Home page, Menu, Contact & social, Search & sharing);
`tagline` is labelled "Home page headline". Labels only — no field names or
data changed. CORS already allows `https://tedxharvardsquare.vercel.app` with
credentials, so invited editors can sign in at `/studio`. Invite them at
sanity.io/manage → Members with the Editor role. Follow-up: Presentation tool
(click-to-edit on the live page) needs draft mode + stega in `@/content`.

### 2026-09-25 — footer and legal pages

Site footer on every page: sign-up CTA (Mailchimp early-access list +
Substack), link columns, live Cambridge clock, back to top, the TEDx licence
line, and a full-width lockup over a red halftone glow (2D canvas, not WebGL).
New Studio field **Early-access list link** (Contact & social); set to the
2026 Mailchimp list. Trimmed white lockup added as
`public/brand/tedx-harvard-square-white-trim.png`. Generic `/privacy` and
`/terms` pages (static, in code) — have someone with legal knowledge review
before the domain switch. Also `/code-of-conduct` and `/accessibility`
(footer column "Policies"). Accessibility page promises a reply within five
business days (owner confirmed). Volunteer and
Apply to speak stay out of the footer for now. Follow-up: move policy copy into
Sanity if organizers need to edit it.

### 2026-09-25 — home 2 brainstorm

Owner wants the footer's red halftone dots to become the site-wide language
("SaaS/code vibe for an ideas conference"), with a left-aligned hero, tried out
on a separate `/home2`. Plan and open questions in `docs/HOME2-PLAN.md`. No
code yet; first step is extracting the footer's dot renderer into a shared
engine.

### 2026-09-25 — home 2 (dot system), built

Seven rounds of sketches with the owner (`docs/HOME2-PLAN.md` §8–13), then built
at `/home2` (noindex, not linked): a full-width one-line headline, one fixed dot
field for the page (an ordered red mass whose edge frays into grey dust, growing
toward the footer), a scroll-lit motto, a sideways-drifting B&W photo strip with
a red pixel hover trail, the dot field drawing the "04" edition number, and past
speakers as a hover-portrait name index. New type tokens: `text-mega`,
`text-statement`, `text-numeral`. Content here can't reach Sanity, so it was
checked against local mock content, lint and typecheck only; check the Vercel
preview with real photos. Open: House naming/weight (conflicts with CLAUDE.md and
DESIGN.md), nav buttons to square, mono labels, and replacing `/`.

### 2026-09-25 — home 2 QA and wrap-up

PR #13 (draft) carries `/home2`; the Vercel preview built green with real Sanity
content. QA fixes: the speaker name list was one unbreakable line (JSX drops
whitespace between elements), which caused a huge horizontal scroll. Names now
wrap, and are smaller on phones. Checked for no horizontal overflow at 375,
1280 and 1920px, and no console errors (against local mock content, since
Sanity is unreachable from the cloud sandbox).

**Edition numbers corrected by the owner:** 1 = April 2025, 2 = Feb 21 2026,
3 = Against Entropy (2027). Docs are updated; **the three `number` fields in
Studio still say 2/3/4 and must be edited** (the slugs `edition-2-2025`,
`edition-3-2026`, `edition-4-against-entropy` also carry the old numbers;
nothing links to them yet, so renaming is optional).

**Next up for home 2:** review the preview with real photos; decide House vs
"Beyond the stage"; square-button nav; mono labels or not; then swap `/home2`
into `/` and delete the old hero and `pixel-blob` scene.

Follow-up: the speaker name index is removed from `/home2` at the owner's request
(don't showcase past speakers on home); a single "Watch the talks" link to
`/speakers` replaces it.

The owner has since corrected the edition `number` fields in Studio (1/2/3).

### 2026-09-25 — home 2 edits

Motto now shows the whole mission statement: the first sentence as before, the
second ("We exist to create those moments…") set smaller beneath it. Hero drops
the red-square edition label; the edition line (number · venue · year) sits
quietly in muted text beside the buttons. Past speakers is a section again:
a count headline, the "Watch the talks" link, and a 4×2 contact sheet of the
most recent portraits (B&W, red pixel hover). New Partners row with the three
sponsor logos (`logoOnDark`, links out). Checked against local mock content
(Sanity unreachable from the cloud sandbox): no overflow at 390 and 1440px, no
console errors.

**Studio edits the owner needs to make** (can't be done from the sandbox):
Against Entropy → Venue: name "Arrow Street Arts", city "Cambridge"; and
optionally drop the em dash from Site settings → Mission statement.

Follow-up the same day: the header's glass pill is now a hard-edged solid box
(links + a square menu toggle split by a rule), matching the square buttons.
It is site-wide, so it shows on `/` too. `/home2` drops every eyebrow label
(red square + small caps): the motto stands alone, "Flagship · Edition 03" is
a row in the When/Where table, the speaker count headline says "past
speakers", and the partners row opens with a plain line of text. Still to
match: eyebrows on `/speakers`, `/faq`, the footer ("Stay in the room") and the
footer's rounded button.

Owner didn't like speaker portraits on home (read as the next lineup). Replaced
with "Watch past talks": four recorded talks as rows (title, speaker, year,
small B&W thumbnail), videos first, linking out to the video or `/speakers`.

Menu and footer squared (PR #14). Menu: key pages are ruled full-width rows
with an arrow (red on hover); the photo is desktop-only (phones gave it a
cramped band); the footer's red halftone (`FooterGlow`, now with `className`
and `active` props, paused while the menu is closed) rises from the panel's
bottom edge. Footer: "Stay in the room." is the heading (no eyebrow), buttons
are `SquareLink` (moved to `src/components/ui/`), and each column hangs from a
hairline rule with a plain small heading. Glow animation unchanged.

**Needs real content — talk stage photos.** Talks have a new optional Studio
field, **Stage photo** (`still`). The home page's past-talks rows show it; until
it is filled, each row shows the speaker's portrait instead. The owner has a
photo for every talk: upload them in Studio → Talk → Stage photo (landscape,
with alt text). Rows with a stage photo are listed first.

Flagship section on `/home2` reworked: the ruled When/Where table and the
dot-drawn "03" are gone. The facts are one sentence ("Flagship, edition 3. 2027
at Arrow Street Arts, Cambridge. Date to be announced.") and the right side is a
photo printed entirely in red halftone (`HalftonePhoto`), which settles in from
the top and swells under the pointer. It uses the edition's **Poster** field
if set, else the first home page photo. New `data-dot-clear="wide"` makes the
page's dot field fade far out around it.

Mobile "scroll past the footer" was iOS rubber-band overscroll revealing black
under the footer glow; `overscroll-behavior-y: none` on `html` stops it (also
disables pull-to-refresh in Android Chrome).

### 2026-09-25 — home 2 on real content

Checked `/home2` locally against live Sanity: every image loads, no console
errors, no overflow. Sanity edits (published): Against Entropy venue set to
Arrow Street Arts, 2 Arrow St, Cambridge MA; its placeholder date
(2027-02-01) cleared, so the page says "Date to be announced". Owner confirmed
no past sponsors on the site — the 3 live partners only, logos not linked.
Still open: talk stage photos (Studio → Talk → Stage photo), optional edition
Poster. Twelve unused past-sponsor logo assets were uploaded to Sanity by
mistake and can be deleted from the media library.

### 2026-09-28 — home 2 becomes the home page

Owner approved. The `/home2` page is now `/` (indexed), `/home2` redirects
permanently to `/`, and `src/components/home2/` is `src/components/home/`.
Deleted the old hero, the `pixel-blob` three.js scene, `hero-motion`, the
placeholder hero images and `GlassButton`. The topics list left the home page
with the old hero (`getTopics` and the topics in Sanity are kept). three.js,
R3F and the `canvas/scene.tsx` wrapper stay for future scenes.

### 2026-09-29 — House page

New `/house`: intro, **Upcoming** (Studio → House event, soonest first, each row
RSVPs on the event's Luma link) and **Past** (shown only once there is one).
With nothing upcoming it says "More to be announced." and points to the Luma
calendar. Events move to Past by themselves once their date passes. New Studio
field **Luma calendar link** (Site settings → Contact & social), set to
`https://luma.com/tedxhsq` (owner); the footer's Follow column
links it too. Checked in the browser with local mock events (not saved to
Sanity). Intro copy is Claude's, adapted from the Webflow home page; owner to
review.

### 2026-10-06 — featured past talks, video links

New Studio field **Home page → Featured talks** (up to 4 talk references, in
order) drives the home page's "Watch past talks"; empty falls back to the old
automatic pick. Rows are taller (thumbnails 224px wide on desktop). PR #23,
merged. Sanity edits (published): owner's stage photos on Jeff Harmon, Shawna
Young, Anya Dillard and Marinela Profi's talks, which are the featured four
(Hanan Nagi dropped); Jeff's video added. Found and linked 6 more videos on the
TEDx Talks channel (Abramson, Choe, Swan, Cordier, Bertrand, Neil). Nine talk
titles changed to match their YouTube titles (owner's call); slugs left as
they were so links don't break.

### 2026-10-06 — home layout and menu polish

Breaking up the run of left-aligned sections on the home page. Past talks
(#25): no rules between rows, no background on hover (the photo colours in
instead, and the icon brightens; keyboard focus too), thumbnails cropped to
4:3 via a new `--aspect-photo` token. Flagship (#26): photo in the left column
on desktop, text right; the red plate now drifts right, toward the text. The
current Flagship photo faces left, away from the text: a right-facing speaker
in Studio (Home page → Flagship photo) would sit better. Partners (#26):
centred, logos 40px tall on mobile, 56px on desktop. Menu (#27): About, FAQ and
Contact grouped flush left, `text-title`, ink-200, so they read over the
halftone. All merged.

### 2026-10-06 — Flagship page

New `/flagship`, led by the current edition (Against Entropy). Hero with the
theme across the top; the theme statement lit line by line; the three
questions stepping across the grid; When/Where beside the edition number drawn
by the dot field; "Meet what's next" beside the Flagship photo; "Now what?"
with the one ask (ticket link once set on the edition, else the early-access
list); past editions; partners. Everything comes from the edition in Studio:
facts on its **Details** tab, the page copy on a new **Flagship page** tab
(place, month until the date is set, statement lines, invitation, questions,
program heading/text/link, closing heading/text). Empty parts are hidden. Sanity
edit (published): the organizers' starter copy filled in on Against Entropy, and
its Theme statement changed to "Everything tends toward disorder. Unless we
choose otherwise." (also shown on the home hero). With no Program link the
section says "Program to be announced" and links to past talks. The home page's
Flagship section now leads with "Explore Against Entropy" → `/flagship`.

### 2026-10-06 — Flagship page, second pass (PR #31, merged)

Owner wanted the page to feel unlike home: more photos, calmer, alternating
backgrounds, dots as an accent. Researched three inspiration sites and other
conference pages, mocked three heroes; owner picked the full-bleed photo. Now:
photo hero → theme (dark, dot field at 0.55) → Why attend + Who's in the room
(paper) → Meet what's next → Speakers 2027 (portraits once speakers are added to
the edition, else "Lineup coming soon" with halftone tiles) → What's included
(paper, "details on their way" until filled) → venue split (photo + paper panel,
Maps link) → Now what? → past editions. Dropped: the dot-drawn "03", the
When/Where table, the partners row. New Studio fields on the edition's Flagship
page tab: first screen photo, Why attend (title/text/photo), Who's in the room
(+ optional real figures and photo), speakers note, what's included, venue photo,
getting there. Sanity (published): photos picked from the Feb 2026 shoot and
**draft copy for owner review** (three reasons, the audience line, "A short walk
from Harvard station on the Red Line").

### 2026-10-07 — TEDx licence compliance (PR #33, merged)

Reviewed the site against the TEDx rules (Web + Social) and TED's organizer
guide. Fixed: partner logos off the homepage (TEDx rules forbid sponsor logos or
names there); new `/sponsor` ("Partners") page with logos at 40px, smaller than
the 48px lockup, and a "Partner with us" email; homepage "What is TEDx?" section
with the required text and a link to ted.com/tedx; new `/about` with the
required "About TEDx" and "About TED" text (fixes the menu's dead About link);
footer licence link now points to ted.com/tedx. Wording in `src/content/tedx.ts`.
Removed the Partner "Presenting" tier (no partner used it).

Both PRs merged 2026-10-07 (#33, then #31). Session tooling notes: two Claude
sessions shared this checkout, so this one used the other's dev server on :3000
(Next refuses a second `next dev` in the same folder); the Browser pane returns
blank screenshots while hidden, so DOM checks stood in.

### 2026-10-07 — Sponsor pitch

`/sponsor` now carries Lorena's pitch from a new Studio singleton, **Sponsor
page** (headline, wide photo, pitch paragraphs, closing question, button
label). Layout: headline on black, wide B&W photo (menu's Sponsor photo until
one is set), the pitch on paper, partner logos, then the ask with a "Become a
sponsor" email button and the address (Site settings → contact email). A fixed
line under the button says partners have no say in who speaks (TEDx rule).
Content created and published in Sanity.

### 2026-10-08 — Domain cutover

Moved `tedxharvardsquare.org` from Webflow to Vercel. Audit first: the live
Webflow site had only six published URLs (`/`, `/faq`, `/flagship`, `/house`,
`/speakers`, `/sponsor`), no sitemap, no CMS detail pages, no analytics or
forms (inline scripts were UI only), so no new redirects were needed. Added both
domains to Sanity CORS; owner added them in Vercel (`www` primary, apex 308)
and swapped the A and CNAME records in Squarespace, leaving MX and TXT alone.
Certificates issued within minutes; every page, both redirects, Studio,
`robots.txt` and `sitemap.xml` checked on the real domain. Found the Google
verification meta missing a character (PR #38).


### 2026-10-08 — Home polish, mobile overflow, headshots (PR #41, merged)

Owner feedback on home. Dot field: the mass now fades well past its old rim,
red giving way to loose grey dot by dot (dithered) so there is no circular edge;
the pointer drags a tapering trail instead of an orb. New `data-dot-stop`
attribute fades the field out above a section: "What is TEDx?" now sits on plain
black. Footer glow spans the whole footer, so its tail rises behind the links
with no edge. Motto: `text-statement` a step smaller (also shrinks the Flagship
page's statement), the answer at `text-title` in grey for a clear hierarchy,
words blur-fade in once on scroll. Photo strip hover is now a soft tail of red
halftone (the Flagship speaker-tile print) instead of square pixels.

Mobile: the Flagship photo's red plate pushed the home page sideways at 375px
(now `overflow-x-clip`); long FAQ questions overflowed (now wrap). Every page
and three speaker pages measured 375px wide afterwards.

Content: em dash removed from the mission statement ("We exist to create those
moments, on stage and in every room we build year-round."). New headshots for
Jayna Swan and Martine Bertrand (owner's files, already web-sized, uploaded
as-is). The two old headshot assets are unreferenced; the owner is deleting
them in Studio (the agent does not hard-delete).

Note: this Mac still resolved the domain to Webflow from a stale DNS cache after
the cutover; public DNS was correct. Check the live site with
`curl --resolve www.tedxharvardsquare.org:443:216.198.79.1` if in doubt.


### 2026-10-09 — Tab crash fix, home Flagship section (PRs #45, #46, merged)

**Crash ("Aw, Snap!", error code 5), PR #45.** The owner's Chrome tab on the
site reached 9 GB after ~9 hours and crashed, on two laptops. Cause: every dot
canvas (dot field, footer/menu glow, halftone prints, photo strip) built new
`Path2D`s every frame; their native memory is nearly invisible to the GC. An
isolated test of the pattern took a tab to ~2.3 GB in a minute. New
`src/lib/dot-batch.ts` keeps each frame's dots in reused buffers and fills them
on the context's own path. The dot field and footer glow also cap at ~60 fps
(120 Hz screens were doing double work), and the dot field reuses one `Range`.
Visuals unchanged.

**Home Flagship section, PR #46.** The red plate's hover swell was added after
its edge fade, so the pointer drew dots out to the plate's hidden rectangle
and showed its corner. `HalftonePhoto` gained `quiet` (oval fade applied last,
no pointer); `FlagshipPhoto` always uses it, so `/flagship` is fixed too. The
section is now a `data-dot-clear="wide"` pocket in the dot field. Copy: the
theme statement from Studio runs under "Flagship 2027" as the through-line,
then edition, venue and date in one smaller line. A mock with an eyebrow line
and the three theme questions was tried and dropped (owner: the eyebrow reads
as AI; the questions weren't needed).

Content (Studio, published): Against Entropy date 2027-02-20. Home Flagship
photo is now the wide Feb 2026 stage shot (speaker beside the TEDx letters
under a projection); the old one was also in the photo strip. Every other
stage photo is already on the home page.

Checked locally at 1280 and 375px: no overflow, no runtime errors. Not yet
proven on the live site: memory staying flat over hours. Reload any tab opened
before the deploy.

### 2026-10-09 — `/speakers` and `/faq` redesign (PR #49, merged)

`/speakers` is one page: the next edition first (its number drawn by the dot
field, as on home), then every past edition as a numbered section with its
date, venue and talk count sticky beside the lineup. Performers are credited
under their edition ("Also on stage"). Portraits arrive as red halftone and
develop into the photo as they scroll in (`PrintedPortrait`), so no face is
hidden behind a hover. The dot field (strength 0.55) stops above the archive.

The speaker dialog is one fixed size from `md` up (`max-h-dialog`, 44rem): the
portrait stays put, only the text column scrolls, and the page behind is
locked. Prev/next (and ← →) step through all 22 speakers without closing.

`/faq`: numbered questions (the open one brightens), and the contact sits
sticky beside the list. No dot field there, on purpose.

Checked at 375px and desktop in the dev server: no horizontal overflow, no
console errors, dialog size identical across speakers.

Follow-up (owner): eyebrows removed site-wide, dotted or not — they read as
a generic-AI tell. FAQ 01 corrected in Studio to "What is TEDxHarvardSquare?".

Merged and deployed to production the same day; Vercel check green, and the
corrected FAQ question confirmed on the live `/faq`. Still worth a look on a
real phone: how the halftone portrait reveal feels, and whether its red is too
much where a white studio backdrop prints as a solid block (the print starts at
80% opacity to soften this).

### 2026-10-09 — Flagship page rebuilt (PR #52, merged)

Reworked after the owner found the page weak, using the Digital Design Days
Milano home page as the structural reference. Two discarded passes on the way:
a full-bleed photo hero (felt dated) and the date drawn in dots as the hero
(PR #51, closed).

Now: date, venue and city top-left with the theme line opposite, "Against
Entropy" stacked huge over the dot field; the theme statement and questions; a
colour collage that drifts and straightens on scroll (dot field stops here);
"Speakers 2027" with halftone "To be announced" tiles, switching to a
large-name list with a portrait beside it once the lineup is in Studio
(previewed with the 2026 lineup); the venue as a scattered red print that
falls into line and develops into the colour photo; the 15 topics as a slow
marquee; tickets on paper.

Content: new **Photos** field on the edition (collage). The owner's Arrow
Street Arts photo was uploaded and published as the edition's venue photo.
"First screen photo" is now "Search photo" (structured data only). Shared
fixes: `SplitReveal` masks reach past the line box and are removed once the
text lands (descenders were clipped); `HalftonePhoto` gained `exposure`.

Checked at 390px and 1440px with headless Chrome screenshots: no horizontal
overflow. Not yet seen on a real phone: the venue print and the collage drift.

### 2026-10-09 — Flagship hero label, fade-up text site-wide (PR #54, merged)

The Flagship hero headline reads "Flagship" (grey) over "Against Entropy",
to set it apart from home, revealed by line. Owner found text "clipping then
fixing" on load; a frame-by-frame recording of the load showed two causes,
both fixed site-wide:

- The full headline flashed before hiding and animating: the `js` class came
  from `next/script` `beforeInteractive`, which can run after the server HTML
  paints. Now an inline script in `<head>`.
- The masked slide-up cut off descenders until the letters landed.
  `SplitReveal` now always fades up a short way in the open (all page h1s and
  leads: Flagship, Speakers, speaker pages, FAQ, House, About, Sponsor).

Char-split headlines stay split after the fade, so kerning is slightly looser
than unsplit text (as before today).

### 2026-10-12 — CI

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck and build on
every PR and on pushes to `main`. Node 24, npm cache, Next build cache. New
`npm run typecheck` script (`next typegen && tsc --noEmit`; the typegen step
creates the global `PageProps`/`LayoutProps` types a fresh checkout lacks). The build reads Sanity's public
API, so CI needs no secrets. Still on the owner: make the check required in
GitHub (Settings → Branches → `main` → require status check "Lint, typecheck,
build") so a red PR can't be merged.

### 2026-10-12 — performance and accessibility pass, round 1

Lighthouse (mobile) on the live site before: home 92, Flagship 80, House 97,
Speakers 92, a speaker page 58, FAQ 98, About 97, Sponsor 97, Privacy 100.
Accessibility 96–100; SEO 100 everywhere.

Fixed:
- **YouTube talks load on click** (`src/components/ui/youtube-embed.tsx`): a
  thumbnail and a square play button; the player iframe arrives on press and
  autoplays. The eager iframe was most of the speaker page's cost (58 → 96).
- **`SplitReveal` accessibility**: SplitText's `aria: "auto"` put `aria-label`
  on `p`/`span`, which ARIA prohibits (Lighthouse a11y 96). The split copy is
  now `aria-hidden` with a visually hidden copy for screen readers; also stops
  char-split headings being read letter by letter. A11y 100 on audited pages.

Found, not yet fixed: **the dot field is the Flagship's main-thread cost.**
It redraws the full screen every frame forever. With it off, Flagship goes
82 → 92 and blocking time 500 → 90 ms (local build). Home pays the same,
less. Fix (pause when nothing moves, or a lower frame rate on phones) waits
for PR #57, which is editing `dot-field.tsx`.

### 2026-10-12 — dot field: same look, a fraction of the work

Measured per frame in headless Chrome: the cost was not the trig but every
dot testing every text pocket (`data-dot-clear`; 43 line boxes on Flagship),
about 150,000 distance checks a frame. Each row now only tests the pockets
that reach it, and each dot skips a pocket it is clear of on either axis; a
pocket that far away multiplies by exactly 1, so nothing drawn changes. Also
cached per viewport size: the per-cell seeds and wave sines (rotated by the
frame's time with angle-sum identities), and the edge harmonics come from
complex multiplication instead of `atan2` + `sin`. Checked numerically against
the old formulas (agree to ~1e-14; the skip never drops a pocket that mattered).

| Per frame | Before | After |
| --- | --- | --- |
| Phone, 4× CPU slowdown | 45 ms (≈20 fps) | 2.3 ms (60 fps) |
| Desktop | 10.7 ms | 1.5 ms |

Lighthouse mobile, local build: Flagship 82 → 92–93 (blocking 500 → 90 ms),
home 94–97 (70 ms).

### 2026-10-12 — Vercel Speed Insights

`@vercel/speed-insights` added next to GA4 in `src/components/site/analytics.tsx`,
with the same rules: live domain only, never `/studio`. It reports real
visitors' Core Web Vitals to the Vercel dashboard and sets no cookies. Needs
enabling once in the Vercel dashboard (owner to-do). `/privacy` already names
Vercel as the site host; whether it should mention performance measurement
too is for the legal reviewer.

### 2026-10-12 — home hero date, loader, Flagship photo (PRs #57, #59, merged)

- **Hero date** (#57): the bottom-right line reads "Edition 03 · Feb 20,
  2027", larger (`text-heading`, foreground). Falls back to the year when the
  edition has no date.
- **Loader** (#57 started it, #59 finished it): `HomeIntro` wraps the hero.
  Hero parts carry `data-intro` + `data-animate`; the headline is split into
  words. `DotField intro` gathers the dots from scattered to ordered, core
  first. `src/lib/intro.ts` holds the timing and decides once per page load
  whether it plays: home only, and only if `localStorage` `tedx:last-seen` is
  over 30 minutes old. The nav writes that timestamp on every page and on
  `pagehide`; visiting any other page ends the loader's turn, so a client-side
  return to home shows the page settled. To replay it: a private window, or
  clear `tedx:last-seen`.
- **Flagship photo** (#59): the scattered red plate is gone. It now prints in
  red halftone and develops into the photo on scroll, as `PrintedPortrait`
  does on `/speakers`. `HalftonePhoto` gained `trail`: a print drawn only
  along the pointer's trail (smaller head), layered over the photo.
- **Seam above "Watch past talks"** (#59): the whole Flagship section was a
  wide pocket, so the field ended in a hard, wavy band above the past talks.
  Now only the copy and the photo are pockets. Wide pockets drop the texture
  wobble (it is fixed to the screen, so on a big pocket it slid along the edge
  while scrolling). Pockets scale with their element's opacity, so the field
  has no holes where loader text hasn't arrived yet; that reads computed
  style per pocket element per frame, cheap next to the dot loop.

Not yet seen at full speed on a real phone (the preview pane throttles
animation; checked by stepping the timelines). Privacy: the loader's
`tedx:last-seen` is a first-party timestamp in `localStorage`, no cookie;
whether `/privacy` should mention it is for the legal reviewer.

### 2026-10-12 — accessibility audit: keyboard, focus, WCAG 2.2 AA

Ran on the live site, every page, at 390px and 1440px:
- **axe-core** (WCAG 2.0/2.1/2.2 A+AA and best practice): **no violations**.
- **Contrast over canvases** (text axe can't judge because it sits on the dot
  field, footer glow or photos): measured from pixels and looked at each flag.
  Passes; the flags were mid-animation captures. Footer glow fades out behind
  the links; the "Watch" pill has its own backing.
- **Keyboard:** every stop on every page shows the red focus ring; none is
  hidden behind the fixed header. Menu and speakers dialog move focus in, keep
  Tab inside (page behind is inert), close on Escape and return focus to the
  trigger; ← → step speakers. FAQ toggles on Enter and Space with
  `aria-expanded`/`aria-controls`. `lang="en"`.
- **Reflow at 320px:** no horizontal scroll, after the fix below.

Fixed: a **"Skip to content"** link (first Tab stop, square white button,
appears only on focus; every `<main>` is now `id="main"`); "Back to top" and
"All speakers" raised to the 24px minimum target (2.5.8); the sponsor ask
heading broke out of a 320px screen ("TEDxHarvardSquare" is one long word at
display size), now wraps there.

Noted, not changed: during the home loader the header is hidden, so the first
Tab lands in the hero until the intro ends (loader work is in progress
elsewhere). Captions and a real screen-reader pass are on the owner list.

### 2026-10-12 — Flagship review, "Over the years"

Reviewed `/flagship` and wrote `docs/FLAGSHIP-PLAN.md` (checklist, research
on past editions, decisions). Built **Over the years** between Topics and
Tickets: past editions as drawers. One is open (colour photo, theme, date and
venue, talk count, a few speakers, "Watch the talks" → `/speakers#edition-N`).
The rest are strips with the photo in red halftone. Hovering or clicking a
strip pulls it open, and on phones the drawers stack. New edition fields:
`recap` and `attendance`. Sanity (published): Edition 2 theme "The Future We
Choose". Checked on a local copy at 375 and 1024px: no overflow, and the
toggle and ARIA states work. The halftone can't draw on a non-allowlisted
localhost port (Sanity CDN CORS), so check the preview for that.

### 2026-10-12 — Flagship hero rework, Edition 1 venue

The `/flagship` hero now leads with "Flagship" (white, `text-mega`) and sets
the theme beneath it at `text-statement`. A first pass made the theme the one
huge line, but that copied the home hero, so the owner asked for "Flagship" to
lead. "Edition 03" now opens the top-left details. Checked at 375 and 1440px:
no overflow, and the hero fits the viewport. Sanity (published): Edition 1
venue is The Engine, 750 Main St.

### 2026-10-12 — Flagship hero details, home hero buttons

`/flagship` hero: the top row is now just the date and the venue at
`text-lead`; "Edition 03" is gone from the hero. The theme statement moved to
the bottom right, opposite "Get early access" (above it on phones). Home hero:
the second button is "Explore Flagship". Checked at the pane width and
1280px: no overflow, and the hero fits the viewport.

### 2026-10-17 — dot edges, About, House, Flagship flow

Owner feedback, built in one pass. None of it seen with real content yet
(Sanity is unreachable from the cloud sandbox), so check the preview.
- **Home dot field:** the stray grey dots stopped on a clean arc near the
  hero headline. Strays now carry on to `STRAY_END` (d = 2.3), thinning,
  shrinking and fading to nothing; `reachLimit` follows it.
- **Menu / footer glow:** every term, the pointer trail included, feathers to
  zero before the canvas top, so the menu's half-height glow has no edge.
- **About:** feature photo and offset gallery (the home hero photos; owner
  wants no new Studio photo fields), "What we do" with Flagship and House
  side by side, and a Team list (names and roles, no portraits) from Team
  member documents, hidden while empty.
- **House:** its own field, `HouseField`: many small gatherings, clusters of
  ordered red that form, hold and dissolve on their own clocks (owner
  approved the idea). Full-screen hero, photo band, "What House is", Upcoming,
  Past, a closing follow ask. Photos come from House events, else the home
  hero photos.
- **Flagship:** The Day rows now centre the text against the photo (7 / gap /
  4 columns), with a faint dot patch (`TextDots`) behind each text column;
  the global field is dimmed to 0.2 there. New after it: a stats band (Studio
  audience figures, then counts from the archive; hidden under two figures),
  "From the stage" (featured talks), and "The people in the room" (links to
  House, Sponsor, newsletter).
- New copy keys are Claude-drafted, owner to review; re-run
  `scripts/seed-page-copy.ts` to fill them in Studio. Claims to confirm:
  Flagship's "conversations between sessions are often the ones that last",
  House's "Rooms are small, so the people in them get to meet", About's
  "Volunteers who organize".

### 2026-10-17 — Flagship: leaner middle, the photos fray

Owner: too many sections between The Day and Speakers, and the text-side
dots were "meh". The stats band and "From the stage" are gone (component and
copy keys removed); "The people in the room" moved below Over the years, so
The Day leads straight into Speakers again. `TextDots` is replaced by
**`PhotoFray`**: each Day photo fades out along the edge facing its text
(`mask-fray-l/r`) and carries on as a red halftone print of itself, dot size
from the photo's own light. Arriving, the print comes loose and blows across
the gutter as grey sand; at mid-screen it pulls back into register (order
wins), with a little red dust always slipping off the very edge; leaving,
it loosens again. The pointer combs strays back. Desktop only; phones keep
the plain photo. Checked on a local mock at 1440px (synthetic stage photo,
since Sanity is unreachable here); the real photos are worth a look.
