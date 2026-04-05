import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls, Stars } from "@react-three/drei";
import { motion } from "framer-motion";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { missionPhases } from "../data/mission";
import {
  getFullTrajectoryPoints,
  getPhaseAnchorPosition,
  getPhaseTrajectoryPoints,
  TRACKER_EARTH_POSITION,
  getTrackerMoonPosition,
} from "../lib/trajectory";
import { getPreviewState } from "../lib/simulation";
import type { MissionPhase, OfficialTrajectoryData, Vector3Tuple } from "../types/mission";
import { SectionHeader } from "./SectionHeader";

interface TrajectorySceneProps {
  currentPosition: Vector3Tuple;
  trajectoryData?: OfficialTrajectoryData;
  focusedPhase: MissionPhase;
  followLive: boolean;
}

const TRACKER_PLANE_ROTATION_X = -0.9;

function toVector(tuple: Vector3Tuple) {
  return new THREE.Vector3(...tuple);
}

function buildSmoothCurve(points: Vector3Tuple[]) {
  const vectors = points.map(toVector);
  if (vectors.length < 3) {
    return vectors;
  }

  if (vectors.length > 600) {
    return vectors;
  }

  return new THREE.CatmullRomCurve3(vectors, false, "centripetal").getPoints(
    Math.max(220, points.length * 16),
  );
}

function PathPlane({
  targetPosition,
  focusedPhase,
  trajectoryData,
  moonPosition,
}: {
  targetPosition: Vector3Tuple;
  focusedPhase: MissionPhase;
  trajectoryData?: OfficialTrajectoryData;
  moonPosition: Vector3Tuple;
}) {
  const fullPathPoints = useMemo(
    () => buildSmoothCurve(getFullTrajectoryPoints(trajectoryData)),
    [trajectoryData],
  );
  const phasePathPoints = useMemo(
    () => buildSmoothCurve(getPhaseTrajectoryPoints(focusedPhase, trajectoryData)),
    [focusedPhase, trajectoryData],
  );
  const checkpointPoints = useMemo(
    () =>
      missionPhases.map((phase, index) =>
        getPhaseAnchorPosition(
          phase.id,
          index === missionPhases.length - 1 ? "end" : "start",
          trajectoryData,
        ),
      ),
    [trajectoryData],
  );
  const moonOrbitPoints = useMemo(() => {
    const radius = Math.hypot(moonPosition[0], moonPosition[2]);

    return buildSmoothCurve(
      Array.from({ length: 90 }, (_, index) => {
        const angle = (index / 90) * Math.PI * 2;
        return [
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius,
        ] as Vector3Tuple;
      }),
    );
  }, [moonPosition]);

  return (
    <group rotation={[TRACKER_PLANE_ROTATION_X, 0, 0]}>
      <Line
        points={moonOrbitPoints}
        color="#cbd5e1"
        transparent
        opacity={0.26}
        lineWidth={1.2}
      />

      <Line
        points={fullPathPoints}
        color="#3b82f6"
        transparent
        opacity={0.9}
        lineWidth={2.3}
      />

      <Line
        points={phasePathPoints}
        color="#e0f2fe"
        transparent
        opacity={1}
        lineWidth={3.5}
      />

      {checkpointPoints.map((point) => (
        <mesh key={point.join("-")} position={point}>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      ))}

      <mesh position={[...TRACKER_EARTH_POSITION]}>
        <ringGeometry args={[1.08, 1.25, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[...moonPosition]}>
        <ringGeometry args={[0.76, 0.9, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.34} side={THREE.DoubleSide} />
      </mesh>

      <Earth />
      <Moon position={moonPosition} />
      <OrionMarker position={targetPosition} />
    </group>
  );
}

function OrionMarker({ position }: { position: Vector3Tuple }) {
  const ref = useRef<THREE.Group>(null);
  const target = useMemo(() => toVector(position), [position]);

  useFrame((_, delta) => {
    if (!ref.current) {
      return;
    }

    ref.current.position.lerp(target, 1 - Math.exp(-delta * 4.4));
    ref.current.rotation.y += delta * 1.4;
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 0.04, 0]}>
        <sphereGeometry args={[0.12, 18, 18]} />
        <meshStandardMaterial color="#ffffff" emissive="#93c5fd" emissiveIntensity={1.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.28, 0.4, 48]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.72} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#7dd3fc" intensity={7} distance={4} />
      <Html center position={[0, 0.5, 0]} distanceFactor={8}>
        <div className="rounded-full border border-cyan-300/[0.15] bg-black/75 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-cyan-100">
          Orion
        </div>
      </Html>
    </group>
  );
}

function Earth() {
  return (
    <group position={TRACKER_EARTH_POSITION}>
      <mesh>
        <sphereGeometry args={[0.92, 48, 48]} />
        <meshStandardMaterial color="#2563eb" emissive="#38bdf8" emissiveIntensity={0.35} />
      </mesh>
      <mesh scale={1.38}>
        <sphereGeometry args={[0.92, 24, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.08} />
      </mesh>
      <Html center position={[1.35, 0.6, 0]} distanceFactor={8}>
        <div className="rounded-full border border-white/10 bg-black/75 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-white">
          Earth
        </div>
      </Html>
    </group>
  );
}

function Moon({ position }: { position: Vector3Tuple }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.64, 36, 36]} />
        <meshStandardMaterial color="#e5e7eb" emissive="#ffffff" emissiveIntensity={0.08} />
      </mesh>
      <Html center position={[0, 0.95, 0]} distanceFactor={8}>
        <div className="rounded-full border border-white/10 bg-black/75 px-2 py-0.5 text-[11px] uppercase tracking-[0.18em] text-white">
          Moon
        </div>
      </Html>
    </group>
  );
}

function CameraRig() {
  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      panSpeed={0.9}
      rotateSpeed={0.8}
      zoomSpeed={0.9}
      minDistance={6}
      maxDistance={42}
      target={[7.8, -1.3, -3.2]}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI / 2.15}
    />
  );
}

function Scene({
  targetPosition,
  focusedPhase,
  trajectoryData,
}: {
  targetPosition: Vector3Tuple;
  focusedPhase: MissionPhase;
  trajectoryData?: OfficialTrajectoryData;
}) {
  const moonPosition = useMemo(() => getTrackerMoonPosition(trajectoryData), [trajectoryData]);

  return (
    <>
      <color attach="background" args={["#020406"]} />
      <fog attach="fog" args={["#020406", 18, 58]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 12, 8]} intensity={1.15} color="#dbeafe" />
      <pointLight position={[0, 2.5, 0]} intensity={8} color="#60a5fa" />
      <pointLight
        position={[moonPosition[0], 1.4, moonPosition[2]]}
        intensity={2.2}
        color="#f8fafc"
      />

      <Stars radius={120} depth={60} count={2200} factor={3} saturation={0} fade speed={0.25} />

      <PathPlane
        targetPosition={targetPosition}
        focusedPhase={focusedPhase}
        trajectoryData={trajectoryData}
        moonPosition={moonPosition}
      />
      <CameraRig />
    </>
  );
}

export function TrajectoryScene({
  currentPosition,
  trajectoryData,
  focusedPhase,
  followLive,
}: TrajectorySceneProps) {
  const previewState = getPreviewState(focusedPhase);
  const targetPosition = followLive ? currentPosition : previewState.previewPosition;

  return (
    <section id="trajectory" className="section-shell">
      <SectionHeader
        eyebrow="Interactive 3D Trajectory"
        title="A mission-path view you can orbit, pan, and zoom"
        description="The path stays flatter and tracker-like, but it now sits in a real 3D scene so you can move the camera around the Earth-Moon geometry."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            {followLive ? "Following live mission phase" : "Previewing selected phase"}
          </span>
          <span className="rounded-full border border-cyan-300/[0.15] bg-cyan-300/10 px-3 py-1 text-cyan-100">
            {focusedPhase.visualState.trajectoryLabel}
          </span>
        </div>
        <p>
          Camera: <span className="text-white">drag orbit, right-drag pan, wheel zoom</span>
        </p>
      </div>

      <motion.div
        key={`${focusedPhase.id}-${followLive ? "live" : "preview"}`}
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="overflow-hidden rounded-[28px] border border-white/10 bg-black"
      >
        <div className="relative h-[460px] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_15%,rgba(255,255,255,0.03),transparent_26%),linear-gradient(180deg,#040507_0%,#000000_100%)]">
          <div className="pointer-events-none absolute left-5 top-4 z-10 rounded-full border border-white/10 bg-black/45 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">
            {trajectoryData ? "official ephemeris" : "fallback path"}
          </div>
          <Canvas camera={{ position: [8.8, 7.6, 15.8], fov: 34 }}>
            <Scene
              targetPosition={targetPosition}
              focusedPhase={focusedPhase}
              trajectoryData={trajectoryData}
            />
          </Canvas>
        </div>
      </motion.div>
    </section>
  );
}
