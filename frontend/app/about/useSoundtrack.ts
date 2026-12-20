import { useCallback, useEffect, useRef, useState } from "react";

const tracks = ["culture", "origins", "spirit", "experience", "roots", "encore"];
const makeTrack = (index: number) => {
  const audio = new Audio(`/about/audio/${tracks[index]}.mp3`);
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;
  return audio;
};

export function useSoundtrack(active: number) {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [error, setError] = useState(false);
  const playing = useRef(new Map<number, HTMLAudioElement>());
  const frame = useRef(0);
  const generation = useRef(0);
  const target = useRef(-1);
  const gain = useRef(0.55);
  const requested = useRef(false);

  const fade = useCallback((index: number) => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const initial = Array.from(playing.current, ([key, audio]) => ({ key, audio, volume: audio.volume }));
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1000);
      const ease = progress * progress * (3 - 2 * progress);
      initial.forEach(({ key, audio, volume }) => {
        audio.volume = volume + ((key === index ? gain.current : 0) - volume) * ease;
      });
      if (progress < 1) frame.current = requestAnimationFrame(tick);
      else initial.forEach(({ key, audio }) => {
        if (key !== index) { audio.pause(); playing.current.delete(key); }
      });
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(async (index: number) => {
    const token = ++generation.current;
    target.current = index;
    let audio = playing.current.get(index);
    if (!audio) {
      audio = makeTrack(index);
      playing.current.set(index, audio);
    }
    try {
      await audio.play();
      if (token !== generation.current) return;
      setError(false);
      fade(index);
    } catch {
      if (token !== generation.current) return;
      requested.current = false;
      target.current = -1;
      setEnabled(false);
      setError(true);
      fade(-1);
    }
  }, [fade]);

  const toggle = useCallback(() => {
    if (requested.current) {
      requested.current = false;
      ++generation.current;
      target.current = -1;
      setEnabled(false);
      fade(-1);
    } else {
      requested.current = true;
      setEnabled(true);
      void start(active);
    }
  }, [active, fade, start]);

  useEffect(() => {
    if (!enabled || target.current === active) return;
    const timeout = window.setTimeout(() => { if (requested.current) void start(active); }, 180);
    return () => window.clearTimeout(timeout);
  }, [active, enabled, start]);

  useEffect(() => {
    gain.current = volume;
    if (requested.current && target.current >= 0) fade(target.current);
  }, [volume, fade]);

  useEffect(() => {
    const entries = playing.current;
    const invalidate = () => { ++generation.current; };
    return () => {
      invalidate();
      requested.current = false;
      cancelAnimationFrame(frame.current);
      entries.forEach((audio) => { audio.pause(); audio.removeAttribute("src"); audio.load(); });
      entries.clear();
    };
  }, []);

  return { enabled, volume, setVolume, toggle, error };
}
