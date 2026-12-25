"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { readWebGLSupport, serverWebGL, subscribeWebGL } from "@/app/about/webgl";
import { useMotion } from "@/components/effects/useMotion";
import { CLOCK } from "@/lib/reveal";
import { Mask } from "./Mask";
import type { Gaze } from "./Mask3D";
import styles from "./doom.module.css";

const Mask3D = dynamic(() => import("./Mask3D"), { ssr: false });

export function Doom({ fontClass }: { fontClass: string }) {
  const root = useRef<HTMLElement>(null);
  const gaze = useRef<Gaze>({ x: 0, y: 0, lids: 1 });
  const { enabled } = useMotion();
  const webGL = useSyncExternalStore(subscribeWebGL, readWebGLSupport, serverWebGL);
  const [lost, setLost] = useState(false);
  const [solid, setSolid] = useState(false);
  const onReady = useCallback(() => setSolid(true), []);
  const onLost = useCallback(() => setLost(true), []);
  const flat = webGL === false || lost;

  useGSAP((_, contextSafe) => {
    const node = root.current;
    if (!node || !contextSafe || calm()) return;
    const face = node.querySelector("[data-face]")!;
    gsap.timeline()
      .from(face, { y: 60, scale: .9, autoAlpha: 0, duration: 1.8 }, 0)
      .from("[data-line]", { y: 40, autoAlpha: 0, duration: 1, stagger: .13 }, .7);
    gsap.timeline({ repeat: -1, repeatDelay: 4.2, delay: 5 })
      .to(gaze.current, { lids: .04, duration: .09, repeat: 1, yoyo: true, ease: "none" });

    const look = (x: number, y: number) => {
      gaze.current.x = x;
      gaze.current.y = y;
      if (!flat) return;
      gsap.to("[data-gaze]", { x: x * 19, y: y * 9, duration: .35, ease: "power3", overwrite: true });
      gsap.to(face, { rotationY: x * 13, rotationX: y * -8, duration: 1.1, ease: "power3", overwrite: "auto" });
    };
    let wander = gsap.delayedCall(2.5, () => {});
    const roam = contextSafe(() => {
      look(gsap.utils.random(-1, 1), gsap.utils.random(-.5, .6));
      wander = gsap.delayedCall(gsap.utils.random(1.4, 3), roam);
    });
    wander = gsap.delayedCall(2.5, roam);
    const watch = contextSafe((event: PointerEvent) => {
      const box = face.getBoundingClientRect();
      const aim = gsap.utils.clamp(-1, 1);
      look(aim((event.clientX - box.left - box.width / 2) / (window.innerWidth * .4)), aim((event.clientY - box.top - box.height / 2) / (window.innerHeight * .5)));
      wander.kill();
      wander = gsap.delayedCall(5, roam);
    });
    window.addEventListener("pointermove", watch, { passive: true });
    window.addEventListener("pointerdown", watch, { passive: true });
    return () => {
      wander.kill();
      window.removeEventListener("pointermove", watch);
      window.removeEventListener("pointerdown", watch);
    };
  }, { scope: root, dependencies: [flat], revertOnUpdate: true });

  return (
    <section ref={root} className={`${styles.world} ${fontClass}`}>
      <div className={styles.face}>
        <div data-face="" className={flat ? undefined : styles.solid} data-ready={solid}>
          {flat ? <Mask className={styles.mask} /> : webGL && <Mask3D gaze={gaze} still={!enabled} onReady={onReady} onLost={onLost} />}
        </div>
      </div>
      <div className={styles.words}>
        <h1 data-line="">Doom sees through it all</h1>
        <p className={styles.taunt} data-line="">You try to fool Doom? <strong>You are the fool.</strong></p>
        <Link href={CLOCK} className={styles.back} data-line="">Return to the countdown</Link>
        <p className={styles.admin} data-line="">Admin? <a href="/admin">Log in here</a></p>
        <p className={styles.note} data-line="">TaHooR says please be patient</p>
      </div>
    </section>
  );
}
