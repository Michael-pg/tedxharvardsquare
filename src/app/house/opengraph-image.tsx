import { getPageCopy } from "@/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "House: TEDxHarvardSquare's year-round programming";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const copy = await getPageCopy("housePage");
  return ogImage({ title: copy.title, eyebrow: copy.shareTagline });
}
