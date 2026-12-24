"use client";
import { useEffect, useRef } from "react";
import { calm, gsap } from "../about/motion";
import styles from "./gallery.module.css";

type Mote = { x: number; y: number; vx: number; vy: number; size: number; phase: number; life: number; age: number };

export function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || calm()) return;

    const glow = document.createElement("canvas");
    glow.width = glow.height = 32;
    const paint = glow.getContext("2d");
    if (!paint) return;
    const light = paint.createRadialGradient(16, 16, 0, 16, 16, 16);
    light.addColorStop(0, "rgba(255,240,196,1)");
    light.addColorStop(0.18, "rgba(255,206,112,.85)");
    light.addColorStop(0.5, "rgba(222,146,48,.18)");
    light.addColorStop(1, "rgba(200,120,30,0)");
    paint.fillStyle = light;
    paint.fillRect(0, 0, 32, 32);

    let width = 0;
    let height = 0;
    let visible = true;
    const motes: Mote[] = [];
    const spawn = (anywhere: boolean): Mote => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -20,
      vx: -6 - Math.random() * 14,
      vy: 10 + Math.random() * 24,
      size: 3 + Math.random() ** 3 * 13,
      phase: Math.random() * 6.28,
      life: Infinity,
      age: 0,
    });
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(Math.min(80, 24 + width / 24));
      while (motes.length < count) motes.push(spawn(true));
      motes.length = count;
    };
    resize();

    let last: [number, number] | null = null;
    const stir = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || motes.length > 130) return;
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      if (last && Math.hypot(x - last[0], y - last[1]) < 34) return;
      last = [x, y];
      motes.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -8 - Math.random() * 22, size: 4 + Math.random() * 7, phase: Math.random() * 6.28, life: 1.5, age: 0 });
    };
    const draw = (_time: number, delta: number) => {
      if (!visible) return;
      const step = Math.min(delta, 50) / 1000;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";
      for (let i = motes.length - 1; i >= 0; i--) {
        const mote = motes[i];
        mote.age += step;
        mote.x += (mote.vx + Math.sin(mote.age * 0.9 + mote.phase) * 16) * step;
        mote.y += mote.vy * step;
        if (mote.age > mote.life) {
          motes.splice(i, 1);
          continue;
        }
        if (mote.y > height + 20 || mote.x < -20) Object.assign(mote, spawn(false), { x: Math.random() * (width + 160) });
        const fade = mote.life === Infinity ? 0.35 + 0.35 * Math.sin(mote.age * 1.7 + mote.phase) : 1 - mote.age / mote.life;
        context.globalAlpha = Math.max(0.04, fade);
        context.drawImage(glow, mote.x - mote.size, mote.y - mote.size, mote.size * 2, mote.size * 2);
      }
      context.globalAlpha = 1;
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    sight.observe(canvas);
    window.addEventListener("pointermove", stir, { passive: true });
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      sizes.disconnect();
      sight.disconnect();
      window.removeEventListener("pointermove", stir);
    };
  }, []);

  return <canvas ref={ref} className={styles.embers} aria-hidden="true" />;
}
