"use client";

import React, { useEffect, useRef } from "react";

export const MapDust: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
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

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > w + 10) m.x = -10;
        if (m.x < -10) m.x = w + 10;
        if (m.y < -10) m.y = h + 10;

        ctx.save();
        ctx.beginPath();
        const grad = ctx.createRadialGradient(
          m.x,
          m.y,
          0.1,
          m.x,
          m.y,
          m.size * 2
        );
        grad.addColorStop(0, `rgba(255, 240, 180, ${m.alpha})`);
        grad.addColorStop(0.5, `rgba(180, 115, 30, ${m.alpha * 0.6})`);
        grad.addColorStop(1, "rgba(120, 70, 10, 0)");
        ctx.fillStyle = grad;
        ctx.arc(m.x, m.y, m.size * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      animId = requestAnimationFrame(render);
    };
    render();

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
