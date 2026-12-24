"use client";

import { useEffect, useRef, useState } from "react";

export default function FeaturedWork({ lang, heading, children }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const rtl = lang === "ar";

  useEffect(() => {
    const list = track.current;
    function update() {
      const x = Math.abs(list.scrollLeft);
      const start = x <= 1;
      const end = x >= list.scrollWidth - list.clientWidth - 1;
      setEdges(old => old.start === start && old.end === end ? old : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [children]);

  function move(step) {
    const list = track.current;
    const x = Math.abs(list.scrollLeft);
    const max = list.scrollWidth - list.clientWidth;
    const edge = rtl ? "right" : "left";
    const origin = list.firstElementChild.getBoundingClientRect()[edge];
    const stops = Array.from(list.children, card =>
      Math.abs(card.getBoundingClientRect()[edge] - origin)
    );
    const target = step > 0
      ? stops.find(stop => stop > x + 1) ?? max
      : stops.reverse().find(stop => stop < x - 1) ?? 0;
    list.scrollTo({
      left: (rtl ? -1 : 1) * Math.min(max, target),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className="work-show" dir={rtl ? "rtl" : "ltr"}>
      <div className="work-heading">
        {heading}
        {!(edges.start && edges.end) && (
          <div className="work-controls">
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-controls="work-track"
                aria-label={step < 0
                  ? (rtl ? "المشروع السابق" : "Previous project")
                  : (rtl ? "المشروع التالي" : "Next project")}
                disabled={step < 0 ? edges.start : edges.end}
                onClick={() => move(step)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
                  strokeLinejoin="round" aria-hidden="true">
                  <path d={(step < 0) !== rtl ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
      <div id="work-track" className="work-track" ref={track}>{children}</div>
    </div>
  );
}
