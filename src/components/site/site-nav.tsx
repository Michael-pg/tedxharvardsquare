import { getMenuImages, getPageCopy, getSiteSettings } from "@/content";
import { navigation } from "@/content/navigation";
import { Nav } from "./nav";

/** Server boundary for the nav: fetches what the client component needs. */
export async function SiteNav() {
  const [site, labels, menuImages] = await Promise.all([getSiteSettings(), getPageCopy("siteSettings"), getMenuImages()]);
  const nav = navigation(labels);
  return (
    <Nav
      barNav={nav.bar}
      menuPrimary={nav.menuPrimary}
      secondary={[...nav.menuSecondary, { label: labels.navContact, href: `mailto:${site.contactEmail}` }]}
      menuImages={menuImages}
    />
  );
}
