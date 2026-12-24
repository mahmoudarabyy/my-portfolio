"use client";

import { Children, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";

export default function FeaturedWork({ items, children, lang }) {
  const [position, setPosition] = useState(0);
  const pointer = useRef(null);
  const dragged = useRef(false);
  const en = lang === "en";
  const direction = en ? 1 : -1;
  const count = items.length;
  const slides = Children.toArray(children);
  if (!count) return null;
  const wrap = n => ((n % count) + count) % count;
  const current = items[wrap(position)];
  const move = step => setPosition(n => n + step);
  function finish(event) {
    const start = pointer.current;
    if (!start || event.pointerId !== start.id) return;
    pointer.current = null;
    event.currentTarget.style.removeProperty("--drag");
    event.currentTarget.removeAttribute("data-moving");
    const distance = event.clientX - start.x;
    if (event.type === "pointerup" && Math.abs(distance) > 35) {
      dragged.current = true;
      move(-Math.sign(distance) * direction);
    }
  }
  return (
    <div className="work-show" role="region" aria-label={en ? "Selected projects" : "المشاريع المختارة"}
      onKeyDown={event => {
        if (count > 1 && ["ArrowLeft","ArrowRight"].includes(event.key)) {
          event.preventDefault();
          move((event.key === "ArrowLeft" ? -1 : 1) * direction);
        }
      }}>
      <div className="work-stage" dir="ltr"
        onDragStart={event => event.preventDefault()}
        onPointerDown={event => {
          dragged.current = false;
          if (count < 2 || !event.isPrimary || event.button !== 0) return;
          pointer.current = { id:event.pointerId, x:event.clientX };
          event.target.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (pointer.current?.id !== event.pointerId) return;
          const dx = event.clientX - pointer.current.x;
          if (Math.abs(dx) < 6 && !dragged.current) return;
          dragged.current = true;
          event.currentTarget.dataset.moving = "true";
          event.currentTarget.style.setProperty("--drag", Math.max(-160, Math.min(160, dx)) + "px");
        }}
        onPointerUp={finish} onPointerCancel={finish}
        onClickCapture={event => {
          if (dragged.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }
        }}>
        {(count > 1 ? [-2,-1,0,1,2] : [0]).map(offset => {
          const index = wrap(position + offset);
          const item = items[index];
          const side = offset * direction;
          return (
            <Link key={position + offset} href={item.href} prefetch={false}
              className="work-slide" data-side={side} aria-label={item.title}
              tabIndex={offset ? -1 : 0} aria-hidden={offset !== 0}
              onClick={event => {
                if (offset) { event.preventDefault(); move(offset); }
              }}>
              {slides[index]}
            </Link>
          );
        })}
      </div>
      <div className="work-controls">
        {count > 1 && <button type="button" aria-label={en ? "Previous project" : "المشروع السابق"} onClick={()=>move(-1)}><Arrow right={!en}/></button>}
        <div aria-live="polite" aria-atomic="true">
          <WorkTitle title={current.title} />
          {count > 1 && <small>{en ? "Drag to explore" : "اسحب لاستكشاف المشاريع"}</small>}
        </div>
        {count > 1 && <button type="button" aria-label={en ? "Next project" : "المشروع التالي"} onClick={()=>move(1)}><Arrow right={en}/></button>}
      </div>
    </div>
  );
}

function WorkTitle({ title }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    let active = true;
    function fit() {
      if (!active || !node.clientWidth) return;
      node.style.removeProperty("font-size");
      const width = node.clientWidth;
      if (node.scrollWidth > width) {
        const base = parseFloat(getComputedStyle(node).fontSize);
        node.style.fontSize = Math.floor(base * (width - 2) / node.scrollWidth * 10) / 10 + "px";
      }
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node.closest(".work-controls"));
    document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); };
  }, [title]);
  return <strong ref={ref} dir="auto">{title}</strong>;
}

function Arrow({right}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path transform={right ? "rotate(180 12 12)" : undefined} d="M20 12H4m7-7-7 7 7 7"/></svg>;
}
