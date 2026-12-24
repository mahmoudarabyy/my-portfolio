"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSiteReady } from "./site-loader";
const arabicParts = [
  ["أصمّم", "purple-highlight"],
  [" تجارب رقمية تجمع", ""],
  ["بين البساطة، الوظيفة، ", ""],
  ["والتأثير.", "green-highlight"],
];

export default function HeroTitle({ lang = "ar", title }) {
  const parts =
    lang === "ar" &&
    (!title ||
      title === "أصمّم تجارب رقمية تجمع بين البساطة، الوظيفة، والتأثير.")
      ? arabicParts
      : lang === "en" &&
          (!title ||
            title ===
              "I design digital experiences with simplicity, purpose, and impact.")
        ? [
            ["I design", "purple-highlight"],
            [" digital experiences", ""],
            [" with simplicity, purpose, and ", ""],
            ["impact.", "green-highlight"],
          ]
        : splitHeadline(title);
  const heading = useRef(null);
  useLayoutEffect(() => {
    const node = heading.current;
    const measure = node.querySelector(".hero-title-space");
    const wrapper = node.parentElement;
    let active = true;
    function fit() {
      if (!active || !wrapper.clientWidth) return;
      node.style.removeProperty("font-size");
      const base = parseFloat(getComputedStyle(node).fontSize);
      const available = wrapper.clientWidth - 14;
      const width = measure.getBoundingClientRect().width;
      if (width > available) {
        node.style.setProperty("font-size", Math.floor(base * available / width * 10) / 10 + "px", "important");
      }
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(wrapper, {box:"border-box"});
    document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); };
  }, [title, lang]);
  const ready = useSiteReady();
  const length = parts.reduce((sum, [text]) => sum + text.length, 0);
  const [count, setCount] = useState(length);
  useEffect(() => {
    if (!ready) {
      setCount(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(length);
      return;
    }
    let timer;
    let current = 0;
    setCount(0);
    const tick = () => {
      current += 1;
      setCount(current);
      if (current < length) timer = setTimeout(tick, 30);
    };
    timer = setTimeout(tick, 250);
    return () => clearTimeout(timer);
  }, [length, title, lang, ready]);
  let offset = 0;
  return (
    <h1
      ref={heading}
      className="hero-title"
      aria-label={parts.map(([text]) => text).join(" ")}
    >
      <span className="hero-title-space" aria-hidden="true">
        {parts.map(([text, className], index) => (
          <span key={index}>
            {index === 2 && <br className="title-break" />}
            <span className={className}>{text}</span>
          </span>
        ))}
        <span className="typing-cursor finished" />
      </span>
      <span className="hero-title-animated" aria-hidden="true">
        {parts.map(([text, className], index) => {
          const visible = text.slice(0, Math.max(0, count - offset));
          offset += text.length;
          return (
            <span key={index} aria-hidden="true">
              {index === 2 && <br className="title-break" />}
              <span className={className}>{visible}</span>
            </span>
          );
        })}
        <span
          aria-hidden="true"
          className={`typing-cursor ${count === length ? "finished" : ""}`}
        />
      </span>
    </h1>
  );
}

function splitHeadline(title) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return [[title, ""]];
  let split = 1;
  for (let i = 2; i < words.length; i++) {
    if (Math.abs(words.slice(0,i).join(" ").length - title.length/2) <
        Math.abs(words.slice(0,split).join(" ").length - title.length/2)) split = i;
  }
  return [[words.slice(0, split).join(" "), ""], ["", ""], [words.slice(split).join(" "), ""]];
}
