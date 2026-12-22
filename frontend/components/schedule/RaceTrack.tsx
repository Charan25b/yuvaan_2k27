"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { CSSProperties, RefObject } from "react";

import { Canvas, useFrame } from "@react-three/fiber";

import {
  Line,
  useGLTF,
} from "@react-three/drei";

import * as THREE from "three";

import { useMotion } from "@/components/effects/useMotion";

import {
  createRoadGeometry,
  createTrackCurve,
  getTrackCurvature,
  getTrackSide,
  TRACK_WIDTH,
  KERB_WIDTH,
} from "./trackGeometry";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Event = {
  id: number;
  title: string;
  time: string;
  venue: string;
  category: string;
  description: string;
};

type Props = {
  day: number;
  trackFile: string;
  events: Event[];
  selectedEvent: number;
  onEventChange: (index: number) => void;
};

type CameraMode = "overview" | "chase";

// --------------------------------------------------
// SECTOR COLORS
// --------------------------------------------------

const SECTOR_COLORS = [
  "#d9362b",
  "#e8aa35",
  "#438d80",
  "#528eae",
];

// Tuned orientation & scale so the circuit spans cleanly above the bottom strip
const CIRCUIT_ROTATION_Y = Math.PI / 2;
const CIRCUIT_SCALE = 1.45;

// --------------------------------------------------
// TRACK BOUNDS HELPER
// --------------------------------------------------

function getTransformedCurveBounds(
  curve: THREE.CatmullRomCurve3,
  rotationY: number,
  scale: number
) {
  const box = new THREE.Box3();
  const samples = 240;
  const euler = new THREE.Euler(0, rotationY, 0);

  for (let i = 0; i <= samples; i++) {
    const p = curve
      .getPointAt(i / samples)
      .clone()
      .applyEuler(euler)
      .multiplyScalar(scale);
    box.expandByPoint(p);
  }

  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);

  return { center, size };
}

// --------------------------------------------------
// TRACK
// --------------------------------------------------

function Track({
  curve,
}: {
  curve: THREE.CatmullRomCurve3;
}) {
  const roadSegments = 2400;

  const roadGeometry = useMemo(
    () =>
      createRoadGeometry(
        curve,
        0,
        1,
        roadSegments,
        TRACK_WIDTH,
        0.12
      ),
    [curve]
  );

  const sectorGeometries = useMemo(
    () =>
      SECTOR_COLORS.map((_, index) => {
        const overlap = 0.0015;

        const start = Math.max(
          0,
          index / 4 - overlap
        );

        const end = Math.min(
          1,
          (index + 1) / 4 + overlap
        );

        return createRoadGeometry(
          curve,
          start,
          end,
          Math.max(
            2,
            Math.ceil(roadSegments * (end - start))
          ),
          TRACK_WIDTH * 0.91,
          0.145
        );
      }),
    [curve]
  );

  const edgeGeometries = useMemo(
    () =>
      [-1, 1].map((direction) => {
        const points: THREE.Vector3[] = [];

        for (let i = 0; i <= 1200; i++) {
          const t = i / 1200;

          const point = curve.getPointAt(t);

          const tangent = curve
            .getTangentAt(t)
            .normalize();

          const side = getTrackSide(tangent);

          points.push(
            point
              .clone()
              .addScaledVector(
                side,
                direction * (TRACK_WIDTH + 0.08)
              )
              .setY(0.2)
          );
        }

        const edgeCurve = new THREE.CatmullRomCurve3(
          points,
          true
        );

        return new THREE.TubeGeometry(
          edgeCurve,
          1200,
          0.035,
          6,
          true
        );
      }),
    [curve]
  );

  return (
    <group>
      {/* Road base */}

      <mesh
        geometry={roadGeometry}
        receiveShadow
        renderOrder={1}
      >
        <meshStandardMaterial
          color="#393b3b"
          roughness={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Four coloured sectors */}

      {sectorGeometries.map((geometry, index) => (
        <mesh
          key={index}
          geometry={geometry}
          renderOrder={2}
        >
          <meshBasicMaterial
            color={SECTOR_COLORS[index]}
            transparent
            opacity={0.34}
            side={THREE.DoubleSide}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      ))}

      {/* Road edges */}

      {edgeGeometries.map((geometry, index) => (
        <mesh
          key={index}
          geometry={geometry}
          renderOrder={3}
        >
          <meshBasicMaterial color="#f4e7ce" />
        </mesh>
      ))}
    </group>
  );
}

// --------------------------------------------------
// TRACK KERBS
// --------------------------------------------------

function TrackKerbs({
  curve,
}: {
  curve: THREE.CatmullRomCurve3;
}) {
  const kerbs = useMemo(() => {
    const result: {
      position: THREE.Vector3;
      rotation: number;
      color: string;
    }[] = [];

    const samples = 480;

    for (let i = 3; i < samples - 3; i += 4) {
      const t = i / samples;

      const curvature = getTrackCurvature(curve, t);

      if (curvature < 0.045) continue;

      const point = curve.getPointAt(t);

      const tangent = curve
        .getTangentAt(t)
        .normalize();

      const side = getTrackSide(tangent);

      const rotation = Math.atan2(
        tangent.x,
        tangent.z
      );

      for (const direction of [-1, 1]) {
        const position = point
          .clone()
          .addScaledVector(
            side,
            direction * (TRACK_WIDTH + KERB_WIDTH / 2)
          );

        position.y = 0.23;

        result.push({
          position,
          rotation,
          color:
            Math.floor(i / 4) % 2 === 0
              ? "#d9362b"
              : "#fff0d9",
        });
      }
    }

    return result;
  }, [curve]);

  return (
    <group>
      {kerbs.map((kerb, index) => (
        <mesh
          key={index}
          position={kerb.position}
          rotation={[0, kerb.rotation, 0]}
          castShadow
        >
          <boxGeometry args={[0.45, 0.12, 0.38]} />

          <meshStandardMaterial
            color={kerb.color}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

// --------------------------------------------------
// SECTOR EVENT BANNERS
// --------------------------------------------------

function EventMarkers({
  curve,
  events,
  selectedEvent,
  calloutRefs,
}: {
  curve: THREE.CatmullRomCurve3;
  events: Event[];
  selectedEvent: number;
  calloutRefs: RefObject<(HTMLDivElement | null)[]>;
}) {
  // Offsets [dx, dy, dz] in local curve space around each sector midpoint
  const bannerOffsets: [number, number, number][] = [
    [0, 0, 40],
    [0, 0 , 16],
    [0,0, -15],
    [13, 0, -2.4],
  ];

  const group = useRef<THREE.Group>(null);
  const projected = useMemo(() => new THREE.Vector3(), []);
  const markers = events.slice(0, 4).map((event, index) => {
    const point = curve.getPointAt((index + 0.5) / 4);
    const [dx, dy, dz] = bannerOffsets[index];
    return {
      event,
      anchorPoint: new THREE.Vector3(point.x, 0.55, point.z),
      calloutAnchor: new THREE.Vector3(point.x + dx, 0.55 + dy, point.z + dz),
    };
  });

  // The outer React tree owns the labels. Project their positions here so
  // route caching can hide the canvas without tearing down nested DOM roots.
  useFrame(({ camera, size }) => {
    const markerGroup = group.current;
    if (!markerGroup) return;
    markerGroup.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    markers.forEach(({ calloutAnchor }, index) => {
      const label = calloutRefs.current[index];
      if (!label) return;
      projected.copy(calloutAnchor).applyMatrix4(markerGroup.matrixWorld);
      const distance = projected.distanceTo(camera.position);
      projected.project(camera);
      label.style.visibility = projected.z >= -1 && projected.z <= 1 ? "visible" : "hidden";
      label.style.transform = `translate3d(${(projected.x + 1) * size.width / 2}px, ${(1 - projected.y) * size.height / 2}px, 0) translate(-50%, -50%)`;
      label.style.zIndex = String(Math.round(100 * (camera.far - distance) / (camera.far - camera.near)));
    });
  });

  return (
    <group ref={group}>
      {markers.map(({ event, anchorPoint, calloutAnchor }, index) => {
        const color = SECTOR_COLORS[index];
        const isActive = selectedEvent === index;

        return (
          <group key={event.id}>
            {/* Leader line from track marker to callout */}

            <Line
              points={[
                anchorPoint,
                new THREE.Vector3(
                  calloutAnchor.x,
                  anchorPoint.y,
                  calloutAnchor.z
                ),
                calloutAnchor,
              ]}
              color={color}
              lineWidth={1.75}
              transparent
              opacity={0.9}
            />

            {/* Track marker */}

            <mesh position={anchorPoint}>
              <sphereGeometry args={[0.24, 24, 24]} />

              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isActive ? 1.5 : 0.45}
              />
            </mesh>

            {/* Active marker ring */}

            {isActive && (
              <mesh
                position={[
                  anchorPoint.x,
                  0.46,
                  anchorPoint.z,
                ]}
              >
                <torusGeometry
                  args={[0.45, 0.045, 12, 48]}
                />

                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.92}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function SectorCallouts({ events, selectedEvent, calloutRefs }: {
  events: Event[];
  selectedEvent: number;
  calloutRefs: RefObject<(HTMLDivElement | null)[]>;
}) {
  return (
    <div className="race-callouts" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {events.slice(0, 4).map((event, index) => {
        const color = SECTOR_COLORS[index];
        const isActive = selectedEvent === index;
        return (
          <div
            key={event.id}
            ref={node => { calloutRefs.current[index] = node; }}
            style={{ position: "absolute", top: 0, left: 0, visibility: "hidden" }}
          >
            <div
              className={`sector-callout ${
                isActive ? "sector-callout-active" : ""
              }`}
              style={
                {
                  "--sector-color": color,
                  width: "max-content",
                  minWidth: "160px",
                  maxWidth: "215px",
                  padding: "8px 11px",
                  borderRadius: "10px",
                  background: isActive
                    ? "#fffdf8"
                    : "rgba(255, 250, 240, 0.95)",
                  border: `1.5px solid ${color}`,
                  boxShadow: isActive
                    ? `0 0 0 3px ${color}33, 0 8px 20px rgba(73, 55, 42, 0.18)`
                    : "0 6px 16px rgba(73, 55, 42, 0.14)",
                  textAlign: "left",
                  color: "#25262a",
                } as CSSProperties
              }
            >
              <div
                className="sector-callout-header"
                style={{
                  display: "inline-block",
                  padding: "2px 7px",
                  borderRadius: "5px",
                  background: color,
                  color: "#ffffff",
                  fontSize: "10px",
                  fontWeight: 900,
                  letterSpacing: "0.8px",
                  marginBottom: "4px",
                  whiteSpace: "nowrap",
                }}
              >
                {isActive
                  ? `NOW • SECTOR 0${index + 1}`
                  : `SECTOR 0${index + 1}`}
              </div>

              <div
                className="sector-callout-title"
                style={{
                  fontSize: "13px",
                  fontWeight: 800,
                  lineHeight: 1.25,
                  color: "#25262a",
                  whiteSpace: "nowrap",
                }}
              >
                {event.title}
              </div>

              <div
                className="sector-callout-time"
                style={{
                  marginTop: "3px",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#72583d",
                  whiteSpace: "nowrap",
                }}
              >
                <span>▦</span>
                <span>{event.time}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --------------------------------------------------
// RACE CAR
// --------------------------------------------------

function RaceCar() {
  const { scene } = useGLTF(
    "/models/mcqueen/scene.gltf"
  );

  const car = useMemo(() => {
    const clone = scene.clone();

    clone.scale.setScalar(0.55);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return clone;
  }, [scene]);

  return <primitive object={car} />;
}

// --------------------------------------------------
// RACING WORLD
// --------------------------------------------------

function RacingWorld({
  curve,
  selectedEvent,
  onEventChange,
  cameraMode,
  motionEnabled,
}: {
  curve: THREE.CatmullRomCurve3;
  selectedEvent: number;
  onEventChange: (index: number) => void;
  cameraMode: CameraMode;
  motionEnabled: boolean;
}) {
  const carRef = useRef<THREE.Group>(null);

  const progress = useRef(0);

  const lastEvent = useRef(-1);

  const cameraTarget = useRef(
    new THREE.Vector3()
  );

  const lookAtTarget = useRef(
    new THREE.Vector3()
  );

  const { center, size } = useMemo(
    () =>
      getTransformedCurveBounds(
        curve,
        CIRCUIT_ROTATION_Y,
        CIRCUIT_SCALE
      ),
    [curve]
  );

  useEffect(() => {
    progress.current = (selectedEvent + 0.002) / 4;
    lastEvent.current = selectedEvent;
  }, [selectedEvent]);

  useFrame((state, delta) => {
    if (!carRef.current) return;

    if (motionEnabled) {
      progress.current =
        (progress.current + delta * 0.055) % 1;

      const t = progress.current;

      const point = curve.getPointAt(t);

      const tangent = curve
        .getTangentAt(t)
        .normalize();

      carRef.current.position.set(
        point.x,
        0.4,
        point.z
      );

      carRef.current.rotation.y = Math.atan2(
        tangent.x,
        tangent.z
      );

      const eventIndex = Math.min(
        3,
        Math.floor(t * 4)
      );

      if (eventIndex !== lastEvent.current) {
        lastEvent.current = eventIndex;
        onEventChange(eventIndex);
      }
    }

    if (cameraMode === "chase") {
      const t = progress.current;

      const localPoint = curve.getPointAt(t);

      const localTangent = curve
        .getTangentAt(t)
        .normalize();

      const worldPoint = localPoint
        .clone()
        .applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          CIRCUIT_ROTATION_Y
        )
        .multiplyScalar(CIRCUIT_SCALE);

      const worldTangent = localTangent
        .clone()
        .applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          CIRCUIT_ROTATION_Y
        )
        .normalize();

      const behind = worldTangent
        .clone()
        .multiplyScalar(-10);

      cameraTarget.current.set(
        worldPoint.x + behind.x,
        worldPoint.y + 5.2,
        worldPoint.z + behind.z
      );

      lookAtTarget.current.set(
        worldPoint.x,
        worldPoint.y + 0.9,
        worldPoint.z
      );

      state.camera.position.lerp(
        cameraTarget.current,
        1 - Math.exp(-delta * 2)
      );

      state.camera.lookAt(lookAtTarget.current);
    } else {
      // Larger framing above the bottom event strip
      const dominantSpan = Math.max(
        size.x * 0.65,
        size.z * 0.95,
        42
      );
      const camHeight = dominantSpan * 1.2;
      const camZOffset = dominantSpan * 0.82;

      cameraTarget.current.set(
        center.x,
        camHeight,
        center.z + camZOffset
      );

      lookAtTarget.current.set(
        center.x,
        0,
        center.z + size.z * 0.28
      );

      state.camera.position.lerp(
        cameraTarget.current,
        1 - Math.exp(-delta * 2)
      );

      state.camera.lookAt(lookAtTarget.current);
    }
  });

  return (
    <group ref={carRef}>
      <RaceCar />
    </group>
  );
}

// --------------------------------------------------
// CIRCUIT
// --------------------------------------------------

function Circuit({
  curve,
  events,
  selectedEvent,
  onEventChange,
  cameraMode,
  motionEnabled,
  calloutRefs,
}: {
  curve: THREE.CatmullRomCurve3 | null;
  events: Event[];
  selectedEvent: number;
  onEventChange: (index: number) => void;
  cameraMode: CameraMode;
  motionEnabled: boolean;
  calloutRefs: RefObject<(HTMLDivElement | null)[]>;
}) {
  if (!curve) return null;

  return (
    <>
      {/* Shared ground plane */}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.2, 0]}
      >
        <planeGeometry args={[300, 300]} />

        <meshStandardMaterial
          color="#dfc49e"
          roughness={1}
        />
      </mesh>

      {/* Rotated & scaled circuit assembly */}

      <group
        rotation={[0, CIRCUIT_ROTATION_Y, 0]}
        scale={[
          CIRCUIT_SCALE,
          CIRCUIT_SCALE,
          CIRCUIT_SCALE,
        ]}
      >
        <Track curve={curve} />

        <TrackKerbs curve={curve} />

        <EventMarkers
          curve={curve}
          events={events}
          selectedEvent={selectedEvent}
          calloutRefs={calloutRefs}
        />

        <RacingWorld
          curve={curve}
          selectedEvent={selectedEvent}
          onEventChange={onEventChange}
          cameraMode={cameraMode}
          motionEnabled={motionEnabled}
        />
      </group>
    </>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function RaceTrackScene({
  day,
  trackFile,
  events,
  selectedEvent,
  onEventChange,
}: Props) {
  const [cameraMode, setCameraMode] =
    useState<CameraMode>("overview");

  const { enabled: motionEnabled } = useMotion();

  const canvasContainerRef =
    useRef<HTMLDivElement>(null);

  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isVisible, setIsVisible] = useState(true);

  const [trackAsset, setTrackAsset] = useState<
    | { trackFile: string; svgText: string }
    | { trackFile: string; error: true }
    | null
  >(null);

  // ------------------------------------------------
  // VISIBILITY OBSERVER
  // ------------------------------------------------

  useEffect(() => {
    const element = canvasContainerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "200px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  // ------------------------------------------------
  // LOAD SVG
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    fetch(`/tracks/${trackFile}.svg`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Track SVG not found");
        }

        return response.text();
      })
      .then((svgText) => {
        if (!cancelled) {
          setTrackAsset({
            trackFile,
            svgText,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTrackAsset({
            trackFile,
            error: true,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [trackFile]);

  // ------------------------------------------------
  // CREATE TRACK CURVE
  // ------------------------------------------------

  const currentTrackAsset =
    trackAsset?.trackFile === trackFile
      ? trackAsset
      : null;

  const svgText =
    currentTrackAsset && "svgText" in currentTrackAsset
      ? currentTrackAsset.svgText
      : null;

  const trackLoadError =
    currentTrackAsset !== null &&
    "error" in currentTrackAsset;

  const curve = useMemo(() => {
    if (!svgText) return null;

    try {
      return createTrackCurve(svgText);
    } catch (error) {
      console.error("Track generation error:", error);
      return null;
    }
  }, [svgText]);

  const trackError =
    trackLoadError ||
    (svgText !== null && !curve);

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <div className="race-scene">
      {/* CAMERA CONTROLS */}

      <div className="race-camera-controls">
        <button
          className={
            cameraMode === "overview"
              ? "camera-active"
              : ""
          }
          onClick={() => setCameraMode("overview")}
        >
          OVERVIEW CAM
        </button>

        <button
          className={
            cameraMode === "chase"
              ? "camera-active"
              : ""
          }
          onClick={() => setCameraMode("chase")}
        >
          CHASE CAM
        </button>
      </div>

      {/* THREE JS CANVAS */}

      <div
        ref={canvasContainerRef}
        className="race-canvas"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={
            motionEnabled && isVisible
              ? "always"
              : "demand"
          }
          camera={{
            position: [0, 56, 36],
            fov: 45,
            near: 0.1,
            far: 500,
          }}
        >
          <color
            attach="background"
            args={["#dfc49e"]}
          />

          <ambientLight intensity={1.5} />

          <hemisphereLight
            args={["#fff5df", "#92775b", 0.7]}
          />

          <directionalLight
            position={[30, 50, 20]}
            intensity={2.5}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-60}
            shadow-camera-right={60}
            shadow-camera-top={60}
            shadow-camera-bottom={-60}
          />

          <pointLight
            position={[-20, 15, -20]}
            intensity={1.5}
            color="#f4b942"
          />

          <Circuit
            curve={curve}
            events={events}
            selectedEvent={selectedEvent}
            onEventChange={onEventChange}
            cameraMode={cameraMode}
            calloutRefs={calloutRefs}
            motionEnabled={
              motionEnabled && isVisible
            }
          />
        </Canvas>
        {curve && <SectorCallouts events={events} selectedEvent={selectedEvent} calloutRefs={calloutRefs} />}

        {/* LOADING / ERROR */}

        {!curve && (
          <div
            className="race-track-message"
            role={trackError ? "alert" : "status"}
            aria-live="polite"
          >
            <div>
              {trackError
                ? "Could not load the circuit SVG. Check public/tracks."
                : "PREPARING THE CIRCUIT..."}
            </div>
          </div>
        )}
      </div>

      {/* COMPACT EVENT STRIP */}

      <div className="race-event-strip race-event-strip-compact">
        {events.map((event, index) => {
          const isActive = selectedEvent === index;

          return (
            <button
              key={event.id}
              className={
                isActive
                  ? "race-event race-event-compact active"
                  : "race-event race-event-compact"
              }
              style={
                {
                  "--sector-color":
                    SECTOR_COLORS[index % 4],
                } as CSSProperties
              }
              onClick={() => onEventChange(index)}
            >
              <div
                className="race-event-top"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "6px",
                  flexWrap: "nowrap",
                }}
              >
                <span style={{ whiteSpace: "nowrap" }}>
                  SECTOR 0{index + 1}
                </span>
                {isActive && (
                  <em
                    className="race-live-pill"
                    style={{
                      fontStyle: "normal",
                      padding: "2px 6px",
                      borderRadius: "999px",
                      background: "#e32624",
                      color: "#ffffff",
                      fontSize: "10px",
                      fontWeight: 900,
                      letterSpacing: "0.6px",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    • LIVE
                  </em>
                )}
              </div>

              <strong>{event.title}</strong>

              <small>{event.time}</small>
            </button>
          );
        })}
      </div>

      {/* RACE HUD */}

      <div className="race-hud">
        <span>DAY 0{day}</span>

        <span>
          SECTOR 0{selectedEvent + 1} / CURRENT EVENT
        </span>

        <span>YUVAAN 2K27</span>
      </div>
    </div>
  );
}

useGLTF.preload("/models/mcqueen/scene.gltf");
