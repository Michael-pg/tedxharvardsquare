import type { Image } from "./types";

/**
 * Photographs from the February 2026 Flagship (by rose.visuallyrad) for the
 * pages that have no photos of their own in Studio. Each is used once, so no
 * page repeats another's picture or the home page's. Originals: the shared
 * Drive folder, by the DSC number beside each.
 */
const photo = (name: string, alt: string, focus?: Image["focus"], size = { width: 2200, height: 1467 }): Image => ({
  src: `/photos/2026/${name}.jpg`,
  alt,
  focus,
  ...size,
});

export const eventPhotos = {
  /** /sponsor, across the top, until Sponsor → Photo is filled. */
  sponsorHeader: [
    // DSC_1779
    photo("audience-red-seats", "Rows of audience members in red theater seats watch the stage.", { x: 0.5, y: 0.6 }),
  ],
  /** /sponsor, beside the pitch, until Sponsor → Pitch photos is filled. */
  sponsor: [
    // DSC_1658, cropped above a sign naming an organisation that is not a current partner
    photo(
      "attendees-draw-each-other",
      "Attendees on both sides of a long table draw one another.",
      { x: 0.5, y: 0.5 },
      { width: 1650, height: 1730 },
    ),
    // DSC_1571
    photo(
      "attendees-hold-up-drawings",
      "Attendees crowded around a long table smile and hold up the portraits they have just drawn.",
    ),
  ],
  /** /house: the wide frame, then the three beside the text. */
  house: [
    // DSC_1529
    photo("drawing-session-long-table", "Two rows of attendees lean over a long table, drawing.", { x: 0.5, y: 0.55 }),
    // DSC_1563
    photo("attendee-laughs-with-drawing", "An attendee laughs while holding up a drawing.", { x: 0.55, y: 0.5 }),
    // DSC_1188
    photo("audience-laughing", "An audience member laughs with their neighbors in front of the red TEDx letters."),
    // DSC_1566
    photo("attendees-at-drawing-table", "Attendees side by side at a drawing table, one looking down at their work, one smiling.", {
      x: 0.7,
      y: 0.5,
    }),
  ],
  /** /about: the wide frame, then the gallery. */
  about: [
    // DSC_1856
    photo("group-on-stage", "Several dozen people pose together on the stage under a large projected illustration.", {
      x: 0.5,
      y: 0.7,
    }),
    // DSC_1232
    photo("host-in-white-suit", "A person in a white suit speaks into a microphone beside the red TEDx letters.", { x: 0.47, y: 0.5 }),
    // DSC_1450
    photo("audience-member-watches-panel", "An audience member, seen from behind, watches a panel on stage.", { x: 0.12, y: 0.5 }),
    // DSC_2138
    photo("singer-at-microphone", "A singer in glasses at a microphone, with a guitarist behind.", { x: 0.75, y: 0.5 }),
    // DSC_1901
    photo("speaker-raises-finger", "A speaker in a blue suit raises one finger mid-talk.", { x: 0.6, y: 0.5 }),
  ],
} satisfies Record<string, Image[]>;
