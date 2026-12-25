"use client";

import React, { useEffect, useRef } from "react";

export const MapDust: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const motes = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.3 + 0.1),
      size: Math.random() * 2.2 + 0.8,
      alpha: Math.random() * 0.45 + 0.15,
    }));

    const speck = document.createElement("canvas");
    speck.width = speck.height = 32;
    const paint = speck.getContext("2d")!;
    const glow = paint.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255, 240, 180, 1)");
    glow.addColorStop(0.5, "rgba(180, 115, 30, 0.6)");
    glow.addColorStop(1, "rgba(120, 70, 10, 0)");
    paint.fillStyle = glow;
    paint.fillRect(0, 0, 32, 32);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let last = 0;
    const render = (now: number) => {
      animId = still.matches ? 0 : requestAnimationFrame(render);
      if (last && now - last < 30) return;
      const step = last ? Math.min((now - last) / (1000 / 60), 4) : 1;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx * step;
        m.y += m.vy * step;
        if (m.x > w + 10) m.x = -10;
        if (m.x < -10) m.x = w + 10;
        if (m.y < -10) m.y = h + 10;
        ctx.globalAlpha = m.alpha;
        ctx.drawImage(speck, m.x - m.size * 2, m.y - m.size * 2, m.size * 4, m.size * 4);
      }
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full" aria-hidden="true"
    />
  );
};
