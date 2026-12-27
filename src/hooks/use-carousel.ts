import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Drives the horizontal slide track. The track's scroll position is the only
 * truth: `current` is read from it, and every way of moving (the row, arrows,
 * ← → keys, hash changes) just asks the browser to scroll there. Scroll-snap
 * does the rest. The URL hash follows `current` (with replaceState). Arrows and
 * keys loop at the ends.
 */
export const useCarousel = (slugs: string[]) => {
  const trackRef = useRef<HTMLElement>(null);
  const indexFromHash = useCallback(() => {
    const i = slugs.indexOf(window.location.hash.slice(1));
    return i < 0 ? 0 : i;
  }, [slugs]);

  const [current, setCurrent] = useState(indexFromHash);
  const currentRef = useRef(current);
  currentRef.current = current;

  const go = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const n = slugs.length;
      const target = ((i % n) + n) % n;
      track.scrollTo({
        left: target * track.clientWidth,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [slugs.length]
  );

  // Open on the slide named in the hash, before the first paint, with every
  // slide (and the window) scrolled to the top. Browsers put scroll positions
  // back on reload and on back/forward, and Chrome does it for the slides' own
  // scroll boxes too, sometimes after load, so this runs again then.
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const toTop = () => {
      window.scrollTo(0, 0);
      trackRef.current?.querySelectorAll<HTMLElement>(".slide-scroll").forEach((el) => {
        el.scrollTop = 0;
      });
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) toTop();
    };
    const track = trackRef.current;
    if (track) track.scrollLeft = currentRef.current * track.clientWidth;
    toTop();
    if (document.readyState !== "complete") window.addEventListener("load", toTop, { once: true });
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("load", toTop);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  // Changing slides lands at the top of the new slide, and leaves the others at
  // their tops too, so coming back to one never opens it halfway down.
  const firstSlide = useRef(true);
  useEffect(() => {
    if (firstSlide.current) {
      firstSlide.current = false;
      return;
    }
    trackRef.current?.querySelectorAll<HTMLElement>(".slide-scroll").forEach((el) => {
      el.scrollTop = 0;
    });
  }, [current]);

  // Follow the scroll position to know which slide is on screen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!track.clientWidth) return;
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== currentRef.current && i >= 0 && i < slugs.length) setCurrent(i);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, [slugs.length]);

  // Keep the hash in sync without filling up the back button.
  useEffect(() => {
    const slug = slugs[current];
    if (window.location.hash.slice(1) !== slug) {
      history.replaceState(null, "", `#${slug}`);
    }
  }, [current, slugs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(currentRef.current + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(currentRef.current - 1);
      }
    };
    const onHashChange = () => go(indexFromHash());
    // Keep the current slide in place when the width changes. (Height-only
    // resizes, like a phone's toolbar, leave a glide alone.)
    let width = trackRef.current?.clientWidth ?? 0;
    const onResize = () => {
      const track = trackRef.current;
      if (!track || track.clientWidth === width) return;
      width = track.clientWidth;
      track.scrollLeft = currentRef.current * width;
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("resize", onResize);
    };
  }, [go, indexFromHash]);

  return { trackRef, current, go };
};
