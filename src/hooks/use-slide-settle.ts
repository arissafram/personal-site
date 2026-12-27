import { useEffect, useState, type RefObject } from "react";

export type SlideSettle = "here" | "elsewhere";

/**
 * Whether the slide that holds `ref` is fully on screen ("here") or not
 * ("elsewhere"). Reads the slide's own visibility, so it knows nothing about
 * the carousel. A slide has to stay fully in view for a moment to count, so
 * one swept past during a glide doesn't.
 */
export const useSlideSettle = (ref: RefObject<Element | null>): SlideSettle => {
  const [settle, setSettle] = useState<SlideSettle>("elsewhere");
  useEffect(() => {
    const slide = ref.current?.closest(".slide");
    if (!slide) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.intersectionRatio >= 0.99) timer = window.setTimeout(() => setSettle("here"), 150);
        else if (!entry.isIntersecting) setSettle("elsewhere");
      },
      { threshold: [0, 0.99] }
    );
    observer.observe(slide);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [ref]);
  return settle;
};
