"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "./useMotion";

export function useScrollReveal() {
  const ref = useRef<HTMLElement>(null);
  const { enabled } = useMotion();

  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root) return;

    const items = [root, ...root.querySelectorAll<HTMLElement>("[data-reveal-part]")];
    const header = document.querySelector("header");
    let frame = 0;

    function update() {
      frame = 0;
      const top = header?.getBoundingClientRect().bottom ?? 0;
      const bottom = window.innerHeight;
      // Measure stationary wrappers before writing styles to their children.
      const bounds = items.map((item) => item.getBoundingClientRect());
      bounds.forEach((box, index) => {
        const span = Math.max(1, Math.min(box.height, bottom - top));
        // Signed distance from fully visible: -1 above, 0 in view, +1 below.
        const fromBottom = Math.max(0, span - (bottom - box.top));
        const fromTop = Math.max(0, span - (box.bottom - top));
        const offset = Math.max(-1, Math.min(1, (fromBottom - fromTop) / span));
        const value = offset.toFixed(4);
        const style = items[index].style;
        if (style.getPropertyValue("--scroll-offset") !== value) {
          style.setProperty("--scroll-offset", value);
        }
      });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    items.forEach((item) => resize.observe(item));
    if (header) resize.observe(header);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      items.forEach((item) => item.style.removeProperty("--scroll-offset"));
    };
  }, [enabled]);

  return ref;
}
