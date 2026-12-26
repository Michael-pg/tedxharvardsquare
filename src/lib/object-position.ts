import type { Image } from "@/content/types";

type Focus = NonNullable<Image["focus"]>;

/** Where a crop rests when Studio has no hotspot: the middle of a photo... */
export const PHOTO_FOCUS: Focus = { x: 0.5, y: 0.5 };
/** ...and higher on a portrait, where the face is. */
export const PORTRAIT_FOCUS: Focus = { x: 0.5, y: 0.3 };

/**
 * CSS `object-position` that keeps the Studio hotspot in frame. A photo without
 * one arrives from Sanity as `null`, whatever the type says.
 */
export function objectPosition(focus: Focus | null | undefined, fallback: Focus = PHOTO_FOCUS) {
  const { x, y } = focus ?? fallback;
  return `${x * 100}% ${y * 100}%`;
}
