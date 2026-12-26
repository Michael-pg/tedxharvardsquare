"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, timing } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { INTRO, introPending, markVisit } from "@/lib/intro";
import type { MenuItem, NavItem } from "@/content/navigation";
import type { MenuImageKey, MenuImages } from "@/content/types";
import { cn } from "@/lib/utils";
import { FooterGlow } from "./footer-glow";

type Tone = "dark" | "light";
/** How far a phone scrolls, in px, before the lockup steps out of the text's way. */
const LOCKUP_LEAVES = 40;
type ImageKey = MenuImageKey | "general";

const CLIP_OPEN = "inset(0% 0% 0% 0%)";
/** Collapsed to the top edge — the panel and its photos wipe down from here. */
const CLIP_TOP = "inset(0% 0% 100% 0%)";

/**
 * Site header: the lockup on the left, a hard-edged box on the right with the
 * three key destinations and the menu toggle — the same square language as
 * the page buttons. The box is solid, not glass, so it reads over photos and
 * the dot field alike.
 *
 * The lockup swaps between the supplied white and black artwork depending on
 * what sits behind it. Sections opt in with `data-nav-theme="light"`; anything
 * untagged is treated as dark, which is the whole site today. On phones the
 * page's text runs in the same column as the lockup, so it fades out once the
 * page scrolls and returns at the top or with the menu.
 *
 * The menu is a full-screen panel that wipes down from above: the key pages as
 * ruled rows, the secondary pages beneath, and the footer's red halftone
 * rising from the bottom edge. From md up a photograph fills the left column,
 * swapped per link on hover; phones skip it and give the space to the links.
 */
export function Nav({
  barNav,
  menuPrimary,
  secondary,
  menuImages,
}: {
  barNav: NavItem[];
  menuPrimary: MenuItem[];
  /** The menu's small links, Contact included. */
  secondary: NavItem[];
  menuImages: MenuImages;
}) {
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<MenuImageKey | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const shownImage = useRef<ImageKey>("general");
  const stackTop = useRef(1);
  const openTimeline = useRef<gsap.core.Timeline | null>(null);
  const reducedMotion = useReducedMotion();

  const imageKeys = (Object.keys(menuImages) as ImageKey[]).filter((key) => menuImages[key]);
  const imageFor = (key: MenuImageKey | null): ImageKey =>
    key && menuImages[key] ? key : "general";

  // Entrance: the bar drops in after the hero copy has begun to settle; on
  // home, after the loader when it plays.
  useGSAP(
    () => {
      if (reducedMotion) {
        gsap.set([bar.current, wordmark.current], { autoAlpha: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        [bar.current, wordmark.current],
        { autoAlpha: 0, y: -24 },
        { autoAlpha: 1, y: 0, delay: introPending() ? INTRO.nav : 0.6, duration: timing.duration.slow, ease: timing.ease.expo },
      );
    },
    { scope: bar, dependencies: [reducedMotion] },
  );

  // Every page notes the visit, so the home loader only plays after time away.
  useEffect(() => {
    markVisit();
    window.addEventListener("pagehide", markVisit);
    return () => window.removeEventListener("pagehide", markVisit);
  }, []);

  // Lockup tone: sample what is under the logo's centre on scroll and resize.
  useEffect(() => {
    let frame = 0;
    const sample = () => {
      frame = 0;
      setScrolled(window.scrollY > LOCKUP_LEAVES);
      const mark = logo.current;
      if (!mark) return;
      const rect = mark.getBoundingClientRect();
      const under = document
        .elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
        .find((element) => !root.current?.contains(element));
      const theme = under?.closest("[data-nav-theme]")?.getAttribute("data-nav-theme");
      setTone(theme === "light" ? "light" : "dark");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sample);
    };
    sample();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Open / close: the panel wipes down, then the photo and the links follow.
  useGSAP(
    () => {
      const panel = overlay.current;
      if (!panel) return;
      openTimeline.current?.kill();

      if (!open) {
        if (gsap.getProperty(panel, "autoAlpha") === 0 || reducedMotion) {
          gsap.set(panel, { autoAlpha: 0, clipPath: CLIP_TOP });
          return;
        }
        gsap.to(panel, {
          clipPath: CLIP_TOP,
          duration: timing.duration.base,
          ease: timing.ease.inOut,
          onComplete: () => {
            gsap.set(panel, { autoAlpha: 0 });
          },
        });
        return;
      }

      // Every opening starts from the general photo, whatever was last hovered.
      const general = media.current?.querySelector('[data-menu-image="general"]');
      if (general) gsap.set(general, { zIndex: ++stackTop.current, clipPath: CLIP_OPEN });
      shownImage.current = "general";

      if (reducedMotion) {
        gsap.set(panel, { autoAlpha: 1, clipPath: CLIP_OPEN });
        return;
      }

      const lines = panel.querySelectorAll("[data-menu-line]");
      const minor = panel.querySelectorAll("[data-menu-minor]");

      const tl = gsap.timeline();
      tl.set(panel, { autoAlpha: 1 })
        .fromTo(
          panel,
          { clipPath: CLIP_TOP },
          { clipPath: CLIP_OPEN, duration: timing.duration.base, ease: timing.ease.inOut },
        )
        .fromTo(
          lines,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: timing.duration.slow,
            ease: timing.ease.expo,
            stagger: timing.stagger.base,
          },
          "-=0.25",
        )
        .fromTo(
          minor,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: timing.duration.base, stagger: timing.stagger.base },
          "<0.3",
        );
      if (media.current) {
        tl.fromTo(
          media.current,
          { clipPath: CLIP_TOP },
          { clipPath: CLIP_OPEN, duration: timing.duration.slow, ease: timing.ease.expo },
          0.35,
        );
      }
      if (general) {
        tl.fromTo(
          general.querySelector("img"),
          { scale: 1.15 },
          { scale: 1, duration: timing.duration.slow * 1.5, ease: timing.ease.expo },
          0.35,
        );
      }
      openTimeline.current = tl;
    },
    { dependencies: [open, reducedMotion] },
  );

  // Hover swap: the link's photograph wipes down over the previous one.
  useGSAP(
    () => {
      const key = imageFor(active);
      if (key === shownImage.current || !media.current) return;
      shownImage.current = key;
      const layer = media.current.querySelector<HTMLElement>(`[data-menu-image="${key}"]`);
      if (!layer) return;

      // Each new photo stacks above the last, so the wipe always reveals
      // over whatever is currently showing.
      gsap.set(layer, { zIndex: ++stackTop.current });

      if (reducedMotion) {
        gsap.set(layer, { clipPath: CLIP_OPEN });
        return;
      }
      gsap.fromTo(
        layer,
        { clipPath: CLIP_TOP },
        { clipPath: CLIP_OPEN, duration: timing.duration.base, ease: timing.ease.expo, overwrite: true },
      );
      gsap.fromTo(
        layer.querySelector("img"),
        { scale: 1.12 },
        { scale: 1, duration: timing.duration.slow, ease: timing.ease.expo, overwrite: true },
      );
    },
    { dependencies: [active, reducedMotion] },
  );

  // While open: Escape closes, the page behind is inert and cannot scroll, and
  // focus moves into the menu — then returns to the toggle on close, but only
  // for keyboard users. After a tap or click, handing focus back would light
  // the focus ring on the toggle (iOS Safari shows it for programmatic focus).
  useEffect(() => {
    if (!open) return;
    let usingPointer = false;
    const onPointer = () => {
      usingPointer = true;
    };
    const onKey = (event: KeyboardEvent) => {
      usingPointer = false;
      if (event.key === "Escape") {
        setOpen(false);
        setActive(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const outside = [...document.body.children].filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && !element.contains(root.current) && !element.inert,
    );
    outside.forEach((element) => (element.inert = true));
    // The panel itself takes focus, not its first link — focusing a link would
    // count as hovering it and swap the photo before anyone has pointed at it.
    overlay.current?.focus({ preventScroll: true });
    const toggleButton = toggle.current;

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.body.style.overflow = previousOverflow;
      outside.forEach((element) => (element.inert = false));
      if (usingPointer) {
        // Focus was on the panel, which is now hidden; drop it rather than
        // leave it stranded there.
        (document.activeElement as HTMLElement | null)?.blur();
      } else {
        toggleButton?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setActive(null);
  };
  // The menu panel is always dark, so it overrides whatever the page shows.
  const onLight = !open && tone === "light";
  const lockupAway = scrolled && !open;

  return (
    <div ref={root}>
      {/* First stop for keyboard users: past the header, straight to the page. */}
      <a
        href="#main"
        inert={open}
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-60 focus-visible:inline-flex focus-visible:h-13 focus-visible:items-center focus-visible:bg-foreground focus-visible:px-4.5 focus-visible:text-body focus-visible:font-medium focus-visible:text-background"
      >
        Skip to content
      </a>
      {/*
        The "Harvard Square" wordmark, in its own fixed layer so it can blend
        with the page: difference turns the white letters black wherever they
        cross white text or a light surface. It mirrors the header's layout
        (the invisible box stands in for the nav) so the halves line up.
      */}
      <div
        ref={wordmark}
        data-animate
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-5 z-50 flex items-center justify-between px-6 mix-blend-difference md:top-6"
      >
        <Image
          src="/brand/tedx-harvard-square-white.png"
          alt=""
          width={2072}
          height={701}
          priority
          className={cn(
            "h-10 w-auto transition-opacity duration-fast clip-lockup-wordmark motion-reduce:transition-none md:h-12",
            lockupAway && "max-md:opacity-0",
          )}
        />
        <div className="h-11" />
      </div>
      <header
        ref={bar}
        data-animate
        className="pointer-events-none fixed inset-x-0 top-5 z-50 flex items-center justify-between px-6 md:top-6"
      >
        {/*
          Official lockup. Only the red "TEDx" half is drawn here; the white
          "Harvard Square" half lives in the blended layer below, so the link
          keeps its full hit area. PNGs stand in until an SVG exists.
        */}
        <Link
          ref={logo}
          href="/"
          onClick={close}
          className={cn(
            "pointer-events-auto relative block shrink-0 transition-opacity duration-fast motion-reduce:transition-none",
            lockupAway && "max-md:pointer-events-none max-md:opacity-0 max-md:focus-visible:opacity-100",
          )}
          aria-label="TEDxHarvardSquare home"
        >
          <Image
            src="/brand/tedx-harvard-square-white.png"
            alt=""
            width={2072}
            height={701}
            priority
            className="h-10 w-auto clip-lockup-mark md:h-12"
          />
        </Link>

        <nav
          aria-label="Primary"
          className={cn(
            "pointer-events-auto flex h-11 items-stretch border transition-colors duration-300",
            // With the menu open the box dissolves, leaving only the close button.
            open
              ? "border-transparent bg-transparent"
              : onLight
                ? "border-ink-200 bg-ink-50"
                : "border-ink-600 bg-background",
          )}
        >
          <ul
            inert={open}
            className={cn(
              "hidden items-stretch transition-opacity duration-300 md:flex",
              open && "opacity-0",
            )}
          >
            {barNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex h-full items-center px-4.5 text-small transition-colors duration-200",
                    onLight
                      ? "text-ink-800 hover:bg-ink-100 hover:text-ink-950"
                      : "text-ink-200 hover:bg-ink-800 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <button
            ref={toggle}
            type="button"
            onClick={() => (open ? close() : setOpen(true))}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn(
              "grid w-11 place-items-center transition-colors duration-200",
              // A rule divides it from the links; alone (phones, menu open) it needs none.
              !open && "md:border-l",
              onLight
                ? "border-ink-200 text-ink-950 hover:bg-ink-950 hover:text-ink-50"
                : "border-ink-600 text-foreground hover:bg-foreground hover:text-background",
            )}
          >
            {open ? <X size={16} strokeWidth={2} /> : <Menu size={16} strokeWidth={2} />}
          </button>
        </nav>
      </header>

      <div
        ref={overlay}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        tabIndex={-1}
        className="invisible fixed inset-0 z-40 overflow-y-auto bg-ink-950 outline-none"
      >
        <FooterGlow active={open} className="absolute inset-x-0 bottom-0 h-1/2" />
        <div className="relative flex min-h-full flex-col px-6 pt-28 pb-10 md:grid md:grid-cols-2 md:gap-12 md:pt-36 md:pb-16 lg:gap-24">
          {/* The full left column from md up; phones give the space to the links. */}
          <div ref={media} className="relative hidden overflow-hidden bg-ink-900 md:block">
            {imageKeys.map((key) => {
              const image = menuImages[key]!;
              return (
                <div
                  key={key}
                  data-menu-image={key}
                  className="absolute inset-0"
                  style={{ zIndex: key === "general" ? 1 : 0 }}
                >
                  <Image
                    src={image.src}
                    alt={key === "general" ? image.alt : ""}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex flex-col md:justify-center">
            <ul onMouseLeave={() => setActive(null)} className="border-t border-rule">
              {menuPrimary.map((item) => (
                <li key={item.href} className="border-b border-rule">
                  <Link
                    href={item.href}
                    onClick={close}
                    onMouseEnter={() => setActive(item.image)}
                    onFocus={() => setActive(item.image)}
                    onBlur={() => setActive(null)}
                    className="group block overflow-hidden"
                  >
                    <span
                      data-menu-line
                      className={cn(
                        "flex items-center justify-between gap-6 py-3 text-display font-medium transition-colors duration-300 md:py-4",
                        active === null && "text-ink-200",
                        active === item.image && "text-foreground",
                        active !== null && active !== item.image && "text-muted",
                      )}
                    >
                      {item.label}
                      <ArrowRight
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-6 shrink-0 text-muted transition-[color,transform] duration-300 ease-out-quart group-hover:translate-x-1 group-hover:text-brand md:size-8"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Set flush left under the rows, close together, so they read as one group. */}
            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-2 md:mt-12 md:gap-x-14">
              {secondary.map((item) => (
                <li key={item.href} data-menu-minor>
                  <Link
                    href={item.href}
                    onClick={close}
                    className="block py-2 text-title font-medium text-ink-200 transition-colors duration-200 hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
