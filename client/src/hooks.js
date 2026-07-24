import { useEffect, useRef, useState } from "react";

// Sets document title + meta description per page (basic SEO)
export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Wiqar Ahmed` : "Wiqar Ahmed | Portfolio";
    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = "description";
        document.head.appendChild(tag);
      }
      tag.content = description;
    }
  }, [title, description]);
}

// Fades elements in as they scroll into view (respects reduced motion)
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("revealed");
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("revealed");
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

// Typing animation for the hero
export function useTyping(phrases, speed = 65, pause = 1600) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(phrases[0]);
      return;
    }
    let i = 0, chars = 0, deleting = false, timer;
    function tick() {
      const phrase = phrases[i % phrases.length];
      chars += deleting ? -1 : 1;
      setText(phrase.slice(0, chars));
      let delay = deleting ? speed / 2 : speed;
      if (!deleting && chars === phrase.length) { deleting = true; delay = pause; }
      else if (deleting && chars === 0) { deleting = false; i++; delay = 350; }
      timer = setTimeout(tick, delay);
    }
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, []);
  return text;
}
