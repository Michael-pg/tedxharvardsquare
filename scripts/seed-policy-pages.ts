/**
 * Copies the policy pages' built-in wording (Code of conduct, Accessibility,
 * Privacy Policy, Terms of Use) into their Studio documents, so editors start
 * from what is live. Reads the pages as rendered by a running site and turns
 * their HTML into Studio rich text.
 *
 *   npm run dev   # in another terminal
 *   npx sanity exec scripts/seed-policy-pages.ts --with-user-token
 *   npx sanity exec scripts/seed-policy-pages.ts --with-user-token -- --site=https://www.tedxharvardsquare.org
 *
 * Safe to re-run: documents are created only if missing and fields are set
 * only where empty, so Studio edits are never overwritten. Point it at a site
 * that still renders the built-in text (an empty Studio field), or it simply
 * copies Studio's own text back.
 */

import { randomBytes } from "node:crypto";
import { JSDOM } from "jsdom";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2026-09-01" });
const site = process.argv.find((arg) => arg.startsWith("--site="))?.slice(7) ?? "http://localhost:3000";

const pages = {
  codeOfConductPage: "/code-of-conduct",
  accessibilityPage: "/accessibility",
  privacyPage: "/privacy",
  termsPage: "/terms",
};

const key = () => randomBytes(6).toString("hex");

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type MarkDef = { _type: "link"; _key: string; href: string };
type Block = {
  _type: "block";
  _key: string;
  style: "normal" | "h2";
  children: Span[];
  markDefs: MarkDef[];
  listItem?: "bullet";
  level?: number;
};

/** One element's inline content as spans, carrying bold, italic and links. */
function toBlock(el: Element, style: Block["style"], list = false): Block {
  const children: Span[] = [];
  const markDefs: MarkDef[] = [];
  const walk = (node: Node, marks: string[]) => {
    if (node.nodeType === 3) {
      const text = (node.textContent ?? "").replace(/\s+/g, " ");
      if (text) children.push({ _type: "span", _key: key(), text, marks });
      return;
    }
    if (node.nodeType !== 1) return;
    const child = node as Element;
    const tag = child.tagName.toLowerCase();
    let next = marks;
    if (tag === "strong" || tag === "b") next = [...marks, "strong"];
    else if (tag === "em" || tag === "i") next = [...marks, "em"];
    else if (tag === "a") {
      const def: MarkDef = { _type: "link", _key: key(), href: child.getAttribute("href") ?? "" };
      markDefs.push(def);
      next = [...marks, def._key];
    }
    child.childNodes.forEach((n) => walk(n, next));
  };
  el.childNodes.forEach((n) => walk(n, []));
  if (children.length) {
    children[0].text = children[0].text.trimStart();
    children[children.length - 1].text = children[children.length - 1].text.trimEnd();
  }
  return {
    _type: "block",
    _key: key(),
    style,
    children: children.filter((span) => span.text),
    markDefs,
    ...(list ? { listItem: "bullet" as const, level: 1 } : {}),
  };
}

/** Paragraphs, section headings and bullet lists, in order. */
function toBlocks(root: Element): Block[] {
  const blocks: Block[] = [];
  const visit = (el: Element) => {
    const tag = el.tagName.toLowerCase();
    if (tag === "h2") blocks.push(toBlock(el, "h2"));
    else if (tag === "p") blocks.push(toBlock(el, "normal"));
    else if (tag === "ul") el.querySelectorAll(":scope > li").forEach((li) => blocks.push(toBlock(li, "normal", true)));
    else Array.from(el.children).forEach(visit);
  };
  Array.from(root.children).forEach(visit);
  return blocks;
}

async function main() {
  const tx = client.transaction();
  for (const [id, path] of Object.entries(pages)) {
    const response = await fetch(new URL(path, site));
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    const { document } = new JSDOM(await response.text()).window;
    const header = document.querySelector("main header");
    const prose = document.querySelector("main .prose");
    if (!header || !prose) throw new Error(`${path}: page structure not found`);

    const updatedText = header.querySelector("p")?.textContent?.replace(/^Updated\s+/i, "").trim();
    const updated = updatedText ? new Date(`${updatedText} UTC`).toISOString().slice(0, 10) : undefined;
    const values = {
      title: header.querySelector("h1")?.textContent?.trim(),
      updated,
      intro: toBlocks(header.querySelector("div") ?? header),
      body: toBlocks(prose),
      seoDescription: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? undefined,
    };
    console.log(`${path}: ${values.title}, updated ${values.updated}, ${values.intro.length} + ${values.body.length} blocks`);
    tx.createIfNotExists({ _id: id, _type: id });
    tx.patch(id, (p) => p.setIfMissing(values));
  }
  if (process.argv.includes("--dry-run")) return;
  const result = await tx.commit();
  console.log(`Seeded policy pages (${result.results.length} mutations).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
