"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { calm, useTouchFeedback } from "./touchFeedback";

const OWN_TOUCH = /^\/(admin|about|gallery|events|intro)?(\/|$)/;

function TouchFeedback({ page }: { page: RefObject<HTMLDivElement | null> }) {
  useTouchFeedback(page);
  return null;
}

let returning = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { returning = true; });

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function PageMotion({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useBeforePaint(() => {
    const root = page.current;
    if (!root || calm()) { returning = false; return; }
    if (returning) {
      const ease = { duration: 520, easing: "cubic-bezier(.4, 0, .2, 1)" };
      root.animate([{ opacity: 0 }, { opacity: 1 }], ease);
      document.body.animate([{ background: "#0b090d" }, { background: "#0b090d" }], ease);
      root.querySelectorAll("[data-rise], [data-open]").forEach((item) => item.getAnimations().forEach((motion) => motion.finish()));
    }
    const settled = returning;
    returning = false;
    const waiting = new Map<Element, Animation>();
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }, index) => {
        observer.unobserve(target);
        target.animate([{ opacity: 0, translate: "0 40px" }, { opacity: 1, translate: "0 0" }], {
          duration: 950, delay: Math.min(index, 8) * 70, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards",
        });
        waiting.get(target)?.cancel();
        waiting.delete(target);
      });
    }, { rootMargin: "0px 0px -5% 0px" });
    root.querySelectorAll("[data-rise]").forEach((item) => {
      if (settled || item.getBoundingClientRect().top <= window.innerHeight * .96) return;
      waiting.set(item, item.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "both" }));
      observer.observe(item);
    });

    gsap.registerPlugin(ScrollTrigger);
    const drifting: Animation[] = [];
    const drift = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-drift]").forEach((item) => {
        const amount = Number(item.dataset.drift);
        const motion = item.animate([{ translate: `0 ${-amount}%` }, { translate: `0 ${amount}%` }], { duration: 1000, fill: "both" });
        motion.pause();
        drifting.push(motion);
        gsap.to(motion, {
          currentTime: 1000, ease: "none",
          scrollTrigger: { trigger: item.parentElement, start: "top bottom", end: "bottom top", scrub: .4 },
        });
      });
    }, root);
    return () => {
      observer.disconnect();
      drift.revert();
      [...waiting.values(), ...drifting].forEach((motion) => motion.cancel());
    };
  }, [pathname]);

  return (
    <div ref={page} className="page-content">
      {!OWN_TOUCH.test(pathname) && <TouchFeedback page={page} />}
      {children}
    </div>
  );
}
