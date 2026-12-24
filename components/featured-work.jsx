"use client";

import { useEffect, useRef } from "react";

export default function FeaturedWork({ children }) {
  const root = useRef(null);

  useEffect(() => {
    const section = root.current;
    const track = section.querySelector(".work-track");
    if (track.children.length < 2 || !window.ResizeObserver) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let top = 0;
    let travel = 0;

    function update() {
      frame = 0;
      if (!travel) return;
      const distance = Math.min(travel, Math.max(0, top - section.getBoundingClientRect().top));
      const step = travel / (track.children.length - 1);
      const pair = Math.floor(distance / step);
      const fraction = Math.min(1, Math.max(0, (distance / step - pair - 0.15) / 0.7));
      const eased = fraction * fraction * (3 - 2 * fraction);
      track.style.transform = `translateY(${-(pair + eased) * step}px)`;
    }

    function schedule() {
      if (!frame && travel) frame = requestAnimationFrame(update);
    }

    function measure() {
      const header = document.querySelector(".portfolio-header");
      const inset = (header?.offsetHeight || 80) + 16;
      const height = track.firstElementChild.offsetHeight;
      const spare = window.innerHeight - inset - height;
      // Use the regular document flow on short screens and for reduced motion.
      if (motion.matches || spare < 16 || !height) {
        travel = 0;
        section.removeAttribute("data-pinned");
        track.style.removeProperty("transform");
        return;
      }
      top = inset + Math.min(72, (spare - 16) / 2);
      travel = track.offsetHeight - height;
      section.style.setProperty("--pair-top", top + "px");
      section.style.setProperty("--pair-size", height + "px");
      section.style.setProperty("--track-size", track.offsetHeight + "px");
      section.dataset.pinned = "";
      update();
    }

    function focusPair(event) {
      if (!travel || !event.target.matches(":focus-visible")) return;
      const row = event.target.closest(".work-pair");
      if (row) window.scrollBy({ top: section.getBoundingClientRect().top - top + row.offsetTop, behavior: "instant" });
    }

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", measure);
    track.addEventListener("focusin", focusPair);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", measure);
      track.removeEventListener("focusin", focusPair);
    };
  }, [children]);

  return (
    <div className="work-show" ref={root}>
      <div className="work-window">
        <div className="work-track">{children}</div>
      </div>
    </div>
  );
}
