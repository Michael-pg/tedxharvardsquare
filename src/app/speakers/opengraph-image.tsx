import { getPageCopy } from "@/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Speakers who have taken the TEDxHarvardSquare stage";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const copy = await getPageCopy("speakersPage");
  return ogImage({ title: copy.title, eyebrow: copy.shareTagline });
}
