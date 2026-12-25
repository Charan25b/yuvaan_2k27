"use client";

import { useEffect, useRef } from "react";
import { calm } from "@/components/effects/touchFeedback";

const DEPTH = 1000;
const TINTS = ["#ffffff", "#cfe0ff", "#fff0c8"];

export function StarFlight({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const still = calm();
    let width = 0, height = 0, frame = 0, last = 0, speed = 0, from = scrollY, seen = true;
    const stars = Array.from({ length: innerWidth < 700 ? 420 : 900 }, (_, i) => ({
      x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: Math.random() * DEPTH + 1, size: .5 + Math.random() ** 3 * 1.9, tint: TINTS[i % 9 ? 0 : 1 + i % 2],
    }));

    const draw = (step: number) => {
      const lens = Math.max(width, height) * 620;
      const trail = Math.max(1.4, Math.abs(speed) * 2.6) * Math.sign(speed || 1);
      const place = (star: (typeof stars)[number], z: number) => {
        star.z = z;
        star.x = (Math.random() - .5) * 2;
        star.y = (Math.random() - .5) * 2;
      };
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      for (const star of stars) {
        star.z -= step;
        if (star.z > DEPTH) place(star, 60 + Math.random() * DEPTH * .9);
        const near = lens / Math.max(1, star.z);
        const x = width / 2 + star.x * near, y = height / 2 + star.y * near;
        if (star.z < 20 || Math.abs(x - width / 2) > width * .56 || Math.abs(y - height / 2) > height * .56) {
          if (step >= 0) place(star, DEPTH * (.55 + Math.random() * .45));
          continue;
        }
        const far = lens / Math.max(20, star.z + trail);
        context.globalAlpha = Math.min(1, 1.25 - star.z / DEPTH);
        context.strokeStyle = star.tint;
        context.lineWidth = star.size * (1.75 - star.z / DEPTH);
        context.beginPath();
        context.moveTo(width / 2 + star.x * far, height / 2 + star.y * far);
        context.lineTo(x + .01, y);
        context.stroke();
      }
    };
    const tick = (now: number) => {
      const delta = Math.min(.05, (now - last) / 1000 || .016);
      last = now;
      const pushed = Math.max(-46, Math.min(46, (scrollY - from) / delta / 95));
      from = scrollY;
      speed += (pushed + 1.1 - speed) * (1 - Math.exp(-delta * 5));
      draw(speed * delta * 60 * .55);
      frame = seen ? requestAnimationFrame(tick) : 0;
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (still) draw(0);
    });
    resize.observe(canvas);
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !still && !frame) { last = performance.now(); from = scrollY; frame = requestAnimationFrame(tick); }
    });
    watch.observe(canvas);
    return () => { cancelAnimationFrame(frame); frame = 0; seen = false; resize.disconnect(); watch.disconnect(); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
