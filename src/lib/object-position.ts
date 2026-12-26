import type { Image } from "@/content/types";

/** CSS `object-position` that keeps the Studio hotspot in frame; faces sit high, hence the default. */
export function objectPosition(image: Image) {
  return `${(image.focus?.x ?? 0.5) * 100}% ${(image.focus?.y ?? 0.3) * 100}%`;
}
