import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { useMotion } from "@/components/effects/useMotion";

const duration = 540;
const easing = "cubic-bezier(.22,.72,.22,1)";

type Snap = { from: number; to: number; animations: Animation[] };
type MotionState = { position: number; snap: Snap | null; frame: number };

function cardFrame(slot: number, position: number, count: number) {
  const half = count / 2;
  const offset = ((slot - position + half) % count + count) % count - half;
  const distance = Math.abs(offset);
  const angle = offset * 25 * Math.PI / 180;
  const yaw = -Math.max(-1, Math.min(1, offset)) * (15 + 19 * distance);
  const reach = 1.6 * Math.max(0, 1 - distance) - .6;
  return {
    transform: `translateX(calc(var(--radius-x) * ${Math.sin(angle)})) translateZ(calc(var(--radius-z) * ${Math.cos(angle) - 1} + var(--reach) * ${reach})) rotateY(${yaw}deg)`,
    opacity: Math.max(0, Math.min(1, (2.8 - distance) * 1.5)),
  };
}

function stopSnap(state: MotionState) {
  if (!state.snap) return;
  const { from, to, animations } = state.snap;
  const progress = animations[0]?.effect?.getComputedTiming().progress ?? 0;
  state.position = from + (to - from) * progress;
  state.snap = null;
  animations.forEach(animation => animation.cancel());
}

function clearDrag(stage: HTMLDivElement, state: MotionState) {
  cancelAnimationFrame(state.frame);
  state.frame = 0;
  for (const slot of Array.from(stage.children) as HTMLElement[]) {
    slot.style.removeProperty("transform");
    slot.style.removeProperty("opacity");
  }
}

export function useCrystalMotion(stage: RefObject<HTMLDivElement | null>, position: number, count: number) {
  const { enabled } = useMotion();
  const motion = useRef<MotionState>({ position, snap: null, frame: 0 });

  const animateTo = useCallback((element: HTMLDivElement, target: number) => {
    const state = motion.current;
    stopSnap(state);
    clearDrag(element, state);
    const from = state.position;
    if (!enabled || Math.abs(from - target) < .001) {
      state.position = target;
      return;
    }

    // Sample the curved track by distance. Transform and opacity are animated
    // by the compositor at its own refresh rate, independently of sample count.
    const segments = Math.max(2, Math.ceil(Math.abs(target - from) * 12));
    const animations = Array.from(element.children, (slot, index) => {
      const frames = Array.from({ length: segments + 1 }, (_, sample) =>
        cardFrame(index, from + (target - from) * sample / segments, count)
      );
      return slot.animate(frames, { duration, easing, fill: "both" });
    });
    const snap = { from, to: target, animations };
    state.snap = snap;
    animations[0].onfinish = () => {
      if (state.snap !== snap) return;
      state.position = target;
      state.snap = null;
      animations.forEach(animation => animation.cancel());
    };
  }, [count, enabled]);

  useLayoutEffect(() => {
    if (stage.current) animateTo(stage.current, position);
  }, [position, stage, animateTo]);

  useLayoutEffect(() => {
    const element = stage.current;
    const state = motion.current;
    return () => {
      stopSnap(state);
      if (element) clearDrag(element, state);
    };
  }, [stage]);

  function beginDrag() {
    const state = motion.current;
    stopSnap(state);
    return state.position;
  }

  function moveDrag(target: number) {
    const state = motion.current;
    state.position = target;
    if (state.frame) return;
    state.frame = requestAnimationFrame(() => {
      state.frame = 0;
      const element = stage.current;
      if (!element) return;
      Array.from(element.children).forEach((slot, index) => {
        const frame = cardFrame(index, state.position, count);
        const card = slot as HTMLElement;
        card.style.transform = frame.transform;
        card.style.opacity = String(frame.opacity);
      });
    });
  }

  function snapTo(target: number) {
    if (stage.current) animateTo(stage.current, target);
  }

  return { beginDrag, moveDrag, snapTo };
}
