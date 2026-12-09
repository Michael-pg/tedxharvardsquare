import { getPageCopy } from "@/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "About TEDxHarvardSquare";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const copy = await getPageCopy("aboutPage");
  return ogImage({ title: copy.title, eyebrow: copy.shareTagline });
}
