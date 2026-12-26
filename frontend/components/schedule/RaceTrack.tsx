"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { ContactShading } from "@/components/three/ContactShading";
import { penumbra, SOFT_SHADOWS, WARM_UP_MS } from "@/components/three/softShadows";
import { useMotion } from "@/components/effects/useMotion";
import { Campus, Props as Instances, Sign } from "./campus/Campus";
import { signTexture } from "./campus/ground";
import { INK, Kit, load, paint, SOLID } from "./campus/kit";
import { CAMPUS, type CampusLayout, layoutFor } from "./campus/layout";
import { fitView, shiftView, type View } from "./cameras";
import { createTrackPath, ribbon, ROAD, type TrackPath } from "./trackPath";

type Event = {
  id: number;
  title: string;
  time: string;
  venue: string;
  category: string;
  description: string;
};

type Props = {
  circuit: string;
  events: Event[];
  selectedEvent: number;
  onEventChange: (index: number) => void;
};

type CameraMode = "overview" | "chase";
type Labels = RefObject<(HTMLButtonElement | null)[]>;

const SECTOR_COLORS = ["#d9362b", "#e8aa35", "#438d80", "#528eae"];
const LOOK = { radius: 1.5, intensity: 2.4, color: "#0b0d10" };
const LAP_SPEED = 0.055;

const colorOf = (index: number) => SECTOR_COLORS[index % SECTOR_COLORS.length];
const sectorName = (index: number) => `Sector ${index + 1}`;
const ahead = (from: number, to: number) => (((to - from) % 1) + 1) % 1;

function Road({ path, sectors, selected, onSelect }: { path: TrackPath; sectors: number; selected: number; onSelect: (index: number) => void }) {
  const surface = useMemo(() => ({
    road: ribbon(path, 0, 1, -ROAD, ROAD, .07),
    edges: [ribbon(path, 0, 1, ROAD - .16, ROAD, .1), ribbon(path, 0, 1, -ROAD, -ROAD + .16, .1)],
  }), [path]);
  const segments = useMemo(() => Array.from({ length: sectors }, (_, index) => ({
    tint: ribbon(path, index / sectors, (index + 1) / sectors, -ROAD + .16, ROAD - .16, .085),
    rails: [ribbon(path, index / sectors, (index + 1) / sectors, ROAD + .08, ROAD + .62, .09), ribbon(path, index / sectors, (index + 1) / sectors, -ROAD - .62, -ROAD - .08, .09)],
    target: ribbon(path, index / sectors, (index + 1) / sectors, -4.4, 4.4, .3),
  })), [path, sectors]);
  const asphalt = useMemo(() => load("asphalt.webp", true), []);
  useEffect(() => () => asphalt.dispose(), [asphalt]);
  const arrows = useMemo(() => {
    const count = Math.max(4, Math.round(26 / sectors) * 2);
    return Array.from({ length: count }, (_, index) => {
      const { x, z, tx, tz } = path.at((selected + (index + .5) / count) / sectors);
      return { x, z, y: .12, turn: Math.atan2(tx, tz), size: .95 };
    });
  }, [path, sectors, selected]);

  useEffect(() => () => [surface.road, ...surface.edges].forEach((part) => part.dispose()), [surface]);
  useEffect(() => () => segments.forEach(({ tint, rails, target }) => [tint, ...rails, target].forEach((part) => part.dispose())), [segments]);

  return (
    <group>
      <mesh geometry={surface.road} receiveShadow><meshStandardMaterial map={asphalt} roughness={.92} side={THREE.DoubleSide} /></mesh>
      {surface.edges.map((edge, index) => <mesh key={index} geometry={edge} receiveShadow><meshStandardMaterial color="#e9e4d6" roughness={.8} side={THREE.DoubleSide} /></mesh>)}
      {segments.map(({ tint, rails, target }, index) => (
        <group key={index}>
          <mesh geometry={tint} receiveShadow>
            <meshStandardMaterial color={colorOf(index)} roughness={.85} transparent opacity={index === selected ? .5 : .1} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          {index === selected && rails.map((rail, side) => <mesh key={side} geometry={rail}><meshBasicMaterial color="#ffd52a" side={THREE.DoubleSide} /></mesh>)}
          <mesh geometry={target} visible={false}
            onClick={(event) => { event.stopPropagation(); onSelect(index); }}
            onPointerOver={(event) => hover(event.nativeEvent, true)}
            onPointerOut={(event) => hover(event.nativeEvent, false)} />
        </group>
      ))}
      <Instances name="chevron" items={arrows} material={ARROW} shadow={false} />
    </group>
  );
}
function hover({ target }: globalThis.Event, on: boolean) {
  if (target instanceof HTMLElement) target.style.cursor = on ? "pointer" : "";
}

const ARROW = new THREE.MeshBasicMaterial({ color: "#fffaf0", transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide });

function Arch({ path, at, color, text, start = false, active = false }: { path: TrackPath; at: number; color: string; text: string; start?: boolean; active?: boolean }) {
  const { x, z, tx, tz } = path.at(at);
  const [solid, ink] = useMemo(() => {
    const kit = new Kit();
    for (const side of [-1, 1]) {
      kit.block(side * 3, 0, 0, 1.1, .5, 1.1, "#49372a");
      for (let i = 0; i < 5; i++) kit.block(side * 3, .5 + i * 1.12, 0, .56, 1.12, .56, start ? (i % 2 ? "#1c1b20" : "#fffdf4") : (i % 2 ? color : "#fff1d7"));
    }
    kit.block(0, 5.9, 0, 7.4, 1.55, .7, start ? "#1c1b20" : color, { ink: true });
    kit.block(0, 7.45, 0, 7.8, .22, 1, "#fff1d7");
    return [kit.geometry(), kit.ink()];
  }, [color, start]);
  const sign = useMemo(() => signTexture(text, start ? "#e32624" : color, "#fffdf4", 512, 100, start), [text, color, start]);
  useEffect(() => () => { solid.dispose(); ink.dispose(); }, [solid, ink]);
  useEffect(() => () => sign.dispose(), [sign]);

  return (
    <group position={[x, 0, z]} rotation-y={Math.atan2(tx, tz)}>
      <mesh geometry={solid} material={SOLID} castShadow receiveShadow />
      <lineSegments geometry={ink} material={INK} />
      <Sign texture={sign} size={[7, 1.36]} position={[0, 6.68, .37]} />
      <Sign texture={sign} size={[7, 1.36]} position={[0, 6.68, -.37]} turn={Math.PI} />
      {active && (
        <mesh position={[0, .16, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[3.7, 4.3, 40]} />
          <meshBasicMaterial color="#ffd52a" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function Labels3D({ path, sectors, selected, mode, focused, labels, top, bottom }: {
  path: TrackPath; sectors: number; selected: number; mode: CameraMode; focused: boolean; labels: Labels; top: number; bottom: number;
}) {
  const point = useMemo(() => new THREE.Vector3(), []);
  const view = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    const placed: { node: HTMLElement; x: number; y: number; w: number; h: number }[] = [];
    labels.current.forEach((node, index) => {
      if (!node || index >= sectors) return;
      const spot = path.at((index + .5) / sectors);
      point.set(spot.x, 8.6, spot.z);
      const distance = point.distanceTo(camera.position);
      const inFront = view.copy(point).applyMatrix4(camera.matrixWorldInverse).z < -1;
      point.project(camera);
      const near = mode === "overview" ? !focused || index === selected : index === selected && distance > 16 && distance < 90;
      const inside = Math.abs(point.x) < 1.05 && Math.abs(point.y) < 1.05;
      const high = mode === "chase" && (1 - point.y) * size.height / 2 - node.offsetHeight < top;
      if (!inFront || !near || !inside || high) {
        node.style.visibility = "hidden";
        return;
      }
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      placed.push({
        node, w, h,
        x: Math.max(w / 2 + 8, Math.min(size.width - w / 2 - 8, (point.x + 1) * size.width / 2)),
        y: Math.max(top + h, Math.min(size.height - bottom - 6, (1 - point.y) * size.height / 2)),
      });
    });
    placed.sort((a, b) => a.y - b.y).forEach((label, index) => {
      for (const other of placed.slice(0, index)) {
        const overlapX = (label.w + other.w) / 2 + 6 - Math.abs(label.x - other.x);
        const overlapY = other.y + label.h + 6 - label.y;
        if (overlapX > 0 && overlapY > 0) label.y += overlapY;
      }
      label.node.style.visibility = "visible";
      label.node.style.transform = `translate3d(${label.x.toFixed(1)}px, ${label.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  });
  return null;
}

function RaceCar({ live }: { live: boolean }) {
  const { scene } = useGLTF("/models/mcqueen/mcqueen.glb");
  const car = useMemo(() => {
    const clone = scene.clone();
    clone.scale.setScalar(0.8);
    clone.traverse((part) => {
      if (part instanceof THREE.Mesh) part.castShadow = part.receiveShadow = live;
    });
    return clone;
  }, [scene, live]);
  return <primitive object={car} />;
}

function World({ path, layout, sectors, selected, mode, focused, moving, live, frame, lapRef, onLap, onLeaveFocus }: {
  path: TrackPath;
  layout: CampusLayout;
  sectors: number;
  selected: number;
  mode: CameraMode;
  focused: boolean;
  moving: boolean;
  live: boolean;
  frame: { width: number; height: number; top: number; bottom: number; side: number };
  lapRef: RefObject<number>;
  onLap: (index: number) => void;
  onLeaveFocus: () => void;
}) {
  const car = useRef<THREE.Group>(null);
  const shade = useMemo(() => paint(128, 128, (ctx) => {
    const fall = ctx.createRadialGradient(64, 64, 14, 64, 64, 62);
    fall.addColorStop(0, "#000000f0");
    fall.addColorStop(.45, "#000000b0");
    fall.addColorStop(1, "#00000000");
    ctx.fillStyle = fall;
    ctx.fillRect(0, 0, 128, 128);
  }), []);
  const reported = useRef(-1);
  const seeking = useRef<number | null>(null);
  const settled = useRef<TrackPath | null>(null);
  const look = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const goalLook = useRef(new THREE.Vector3());
  const shifted = useRef<typeof frame | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const portrait = frame.width < frame.height;

  const views = useMemo(() => {
    const track = path.samples.filter((_, index) => index % 20 === 0).map(({ x, z }) => new THREE.Vector3(x, 0, z));
    const { academic, green, cream, gate } = CAMPUS;
    const sites = portrait ? [] : [academic, green, cream].flatMap(({ x, z }) => [-10, 10].map((dx) => new THREE.Vector3(x + dx, 11, z))).concat(new THREE.Vector3(gate.x + 8, 0, gate.z), new THREE.Vector3(green.x - 8, 0, green.z + 3), new THREE.Vector3(green.x + 10, 0, green.z + 6));
    return {
      overview: fitView([...track, ...sites], portrait ? layout.upright : layout.azimuth, portrait ? .98 : .72, 26, frame),
      sectors: Array.from({ length: sectors }, (_, index) => {
        const points = Array.from({ length: 13 }, (_, step) => {
          const { x, z } = path.at((index + step / 12) / sectors);
          return new THREE.Vector3(x, step === 6 ? 11 : 0, z);
        });
        return fitView(points, layout.azimuth, .62, 30, frame);
      }),
    };
  }, [path, layout, sectors, frame, portrait]);

  useEffect(() => {
    shifted.current = null;
    invalidate();
  }, [frame, invalidate]);

  useEffect(() => {
    if (reported.current !== selected) {
      const start = (selected + .002) / sectors;
      if (moving && reported.current >= 0 && settled.current === path) seeking.current = start;
      else lapRef.current = start;
      reported.current = selected;
    }
    invalidate();
  }, [selected, sectors, moving, path, lapRef, invalidate, mode, focused]);

  useFrame(({ camera }, elapsed) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    if (shifted.current !== frame) shiftView(camera, shifted.current = frame);
    const delta = Math.min(elapsed, .1);
    if (moving && seeking.current !== null) {
      const left = ahead(lapRef.current, seeking.current);
      const step = Math.max(LAP_SPEED, Math.min(.5, left * 2.6)) * delta;
      if (left <= step || left > .998) {
        lapRef.current = seeking.current;
        seeking.current = null;
      } else lapRef.current = (lapRef.current + step) % 1;
    } else if (moving) {
      lapRef.current = (lapRef.current + delta * LAP_SPEED * (focused ? .5 : 1)) % 1;
      const index = Math.min(sectors - 1, Math.floor(lapRef.current * sectors));
      if (index !== reported.current) {
        reported.current = index;
        if (focused) onLeaveFocus();
        onLap(index);
      }
    }

    const spot = path.at(lapRef.current);
    car.current?.position.set(spot.x, .78, spot.z);
    if (car.current) car.current.rotation.y = Math.atan2(spot.tx, spot.tz);

    let view: View;
    if (mode === "chase") {
      const trail = path.at(lapRef.current - .012);
      const lead = path.at(lapRef.current + .02);
      const dx = lead.x - trail.x;
      const dz = lead.z - trail.z;
      const reach = Math.hypot(dx, dz) || 1;
      goal.current.set(spot.x - dx / reach * (portrait ? 11.5 : 10), portrait ? 6 : 5, spot.z - dz / reach * (portrait ? 11.5 : 10));
      goalLook.current.set(spot.x + dx / reach * 4, 1.3, spot.z + dz / reach * 4);
      view = { position: goal.current, target: goalLook.current, fov: portrait ? 60 : 50 };
    } else view = focused ? views.sectors[selected] ?? views.overview : views.overview;

    const instant = !moving || settled.current !== path;
    const follow = instant ? 1 : 1 - Math.exp(-delta * (mode === "chase" ? 5 : 3.2));
    camera.position.lerp(view.position, follow);
    look.current.lerp(view.target, follow);
    camera.fov += (view.fov - camera.fov) * follow;
    camera.updateProjectionMatrix();
    camera.lookAt(look.current);
    settled.current = path;
  });

  return (
    <group ref={car}>
      <Suspense fallback={null}><RaceCar live={live} /></Suspense>
      <mesh rotation-x={-Math.PI / 2} position={[0, -.62, 0]} renderOrder={2}>
        <planeGeometry args={[3.3, 5.6]} />
        <meshBasicMaterial map={shade} transparent opacity={live ? .45 : .85} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Sky() {
  const texture = useTexture("/schedule/sky.webp", (loaded) => {
    loaded.mapping = THREE.EquirectangularReflectionMapping;
    loaded.colorSpace = THREE.SRGBColorSpace;
  });
  return <primitive attach="background" object={texture} />;
}

function SunShadows({ version, live }: { version: unknown; live: boolean }) {
  const stale = useRef(true);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    stale.current = true;
    invalidate();
  }, [version, invalidate]);
  useFrame(({ gl }) => {
    gl.shadowMap.autoUpdate = false;
    if (!stale.current && !live) return;
    gl.shadowMap.needsUpdate = true;
    stale.current = false;
  });
  return null;
}

function Scene({ path, layout, detail, labels, frame, sectors, selected, mode, focused, moving, live, onSelect, onLap, onLeaveFocus }: {
  path: TrackPath;
  layout: CampusLayout;
  detail: "high" | "low";
  labels: Labels;
  frame: { width: number; height: number; top: number; bottom: number; side: number };
  sectors: number;
  selected: number;
  mode: CameraMode;
  focused: boolean;
  moving: boolean;
  live: boolean;
  onSelect: (index: number) => void;
  onLap: (index: number) => void;
  onLeaveFocus: () => void;
}) {
  const lapRef = useRef(0);
  return (
    <>
      <Campus layout={layout} path={path} detail={detail} moving={moving} />
      <Road path={path} sectors={sectors} selected={selected} onSelect={onSelect} />
      <Arch path={path} at={.004} color="#e32624" text="YUVAAN GP" start />
      {Array.from({ length: sectors }, (_, index) => (
        <Arch key={index} path={path} at={(index + .5) / sectors} color={colorOf(index)} text={sectorName(index)} active={index === selected} />
      ))}
      <World path={path} layout={layout} sectors={sectors} selected={selected} mode={mode} focused={focused} moving={moving} live={live} frame={frame} lapRef={lapRef} onLap={onLap} onLeaveFocus={onLeaveFocus} />
      <Labels3D path={path} sectors={sectors} selected={selected} mode={mode} focused={focused} labels={labels} top={frame.top} bottom={frame.bottom} />
      <SunShadows version={path} live={live && moving} />
      {live && <ContactShading look={LOOK} />}
    </>
  );
}

const small = () => window.matchMedia("(max-width: 768px), (pointer: coarse) and (max-width: 1024px)").matches;
const canRender = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

export default function RaceTrackScene({ circuit, events, selectedEvent, onEventChange }: Props) {
  const [supported] = useState(canRender);
  const [compact] = useState(small);
  const [cameraMode, setCameraMode] = useState<CameraMode>(() => (small() ? "chase" : "overview"));
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [sharpness, setSharpness] = useState(() => Math.min(compact ? 1.6 : 1.75, Math.max(1, window.devicePixelRatio)));
  const [frame, setFrame] = useState({ width: 1200, height: 680, top: 70, bottom: 150, side: 20 });
  const { enabled: motionEnabled } = useMotion();
  const container = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const [opened] = useState(() => performance.now());
  const [live, setLive] = useState(!compact && navigator.hardwareConcurrency > 4);
  const detail = compact || navigator.hardwareConcurrency <= 4 ? "low" : "high";
  const sectors = events.length || 4;
  const layout = layoutFor(circuit);
  const path = useMemo(() => createTrackPath(layout.circuit), [layout]);
  const moving = motionEnabled && visible;

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px" });
    const resize = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      setFrame({ width, height, top: 66, bottom: strip.current ? height - strip.current.offsetTop : 150, side: width < 650 ? 10 : 24 });
    });
    observer.observe(element);
    resize.observe(element);
    if (strip.current) resize.observe(strip.current);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, []);

  useEffect(() => {
    const row = strip.current;
    const card = row?.children[selectedEvent];
    if (!row || !(card instanceof HTMLElement) || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2, behavior: motionEnabled ? "smooth" : "auto" });
  }, [selectedEvent, motionEnabled]);

  const select = useCallback((index: number) => {
    setFocused(true);
    onEventChange(index);
  }, [onEventChange]);
  const leaveFocus = useCallback(() => setFocused(false), []);
  const switchCamera = (mode: CameraMode) => {
    setCameraMode(mode);
    setFocused(false);
  };

  return (
    <div className="race-scene">
      <div className="race-camera-controls">
        {(["overview", "chase"] as const).map((mode) => (
          <button key={mode} type="button" aria-pressed={cameraMode === mode} className={cameraMode === mode ? "camera-active" : ""} onClick={() => switchCamera(mode)}>
            {mode === "overview" ? "Whole track" : "Follow the car"}
          </button>
        ))}
      </div>

      <div ref={container} className="race-canvas" role="group" aria-label="Miniature IIIT Guwahati campus circuit. Use the sector buttons below to choose an event.">
        {supported && (
          <Canvas gl={{ toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }} shadows={SOFT_SHADOWS} onCreated={({ gl }) => { gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; }} dpr={[1, sharpness]} frameloop={moving ? "always" : "demand"}
            camera={{ position: [60, 90, 150], fov: 26, near: 1, far: 700 }} aria-hidden="true">
            <PerformanceMonitor bounds={() => [28, 55]} onDecline={() => {
              if (performance.now() - opened < WARM_UP_MS) return;
              if (sharpness > 1) setSharpness((value) => Math.max(1, value - .25));
              else setLive(false);
            }} />
            <color attach="background" args={["#a9bfcf"]} />
            <fog attach="fog" args={["#b9c8d2", 210, 620]} />
            <Suspense fallback={null}><Environment files="/schedule/sky.hdr" environmentIntensity={.2} /></Suspense>
            <Suspense fallback={null}><Sky /></Suspense>
            <hemisphereLight args={["#cfe0f2", "#6f6a4c", .75]} />
            <directionalLight position={[-84, 54, 42]} intensity={4.6} color="#ffecca" castShadow
              shadow-mapSize={detail === "low" ? [2048, 1714] : [4096, 3427]} shadow-bias={-.0003} shadow-normalBias={.06} shadow-radius={penumbra(260, 196, .032)}
              shadow-camera-left={-98} shadow-camera-right={98} shadow-camera-top={82} shadow-camera-bottom={-82} shadow-camera-far={260} />
            <Scene path={path} layout={layout} detail={detail} labels={labels} frame={frame} sectors={sectors} selected={selectedEvent}
              mode={cameraMode} focused={focused} moving={moving} live={live} onSelect={select} onLap={onEventChange} onLeaveFocus={leaveFocus} />
          </Canvas>
        )}

        {supported && (
          <div className="race-callouts" aria-hidden="true">
            {events.map((event, index) => (
              <button key={event.id} type="button" tabIndex={-1} ref={(node) => { labels.current[index] = node; }}
                className={`sector-callout${selectedEvent === index ? " sector-callout-active" : ""}`}
                style={{ "--sector-color": colorOf(index) } as CSSProperties} onClick={() => select(index)}>
                <span className="sector-callout-header">{sectorName(index)}</span>
                <strong className="sector-callout-title">{event.title}</strong>
                {isSet(event.time) && <span className="sector-callout-time">{event.time}</span>}
              </button>
            ))}
          </div>
        )}

        {!supported && (
          <div className="race-track-message" role="alert">
            <div>The 3D campus could not load here. Pick an event below to see its details.</div>
          </div>
        )}
      </div>

      <div ref={strip} className="race-event-strip" style={{ "--sectors": sectors } as CSSProperties}>
        {events.map((event, index) => {
          const active = selectedEvent === index;
          return (
            <button key={event.id} type="button" aria-pressed={active} className={active ? "race-event active" : "race-event"}
              style={{ "--sector-color": colorOf(index) } as CSSProperties} onClick={() => select(index)}>
              <span className="race-event-top">
                {sectorName(index)}
              </span>
              <strong>{event.title}</strong>
              {isSet(event.time) && <small>{event.time}</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const isSet = (value?: string) => Boolean(value) && !/^(tbd|tba|to be announced)$/i.test(value ?? "");

useGLTF.preload("/models/mcqueen/mcqueen.glb");
