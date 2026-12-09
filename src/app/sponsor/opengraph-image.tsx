import { getPageCopy } from "@/content";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Sponsor TEDxHarvardSquare";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const [copy, labels] = await Promise.all([getPageCopy("sponsorPage"), getPageCopy("siteSettings")]);
  return ogImage({ title: labels.navSponsor, eyebrow: copy.shareTagline });
}
