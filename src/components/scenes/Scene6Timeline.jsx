import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Edges } from "@react-three/drei";
import * as THREE from "three";
import { STATIONS } from "../CameraRig";

const CENTER = STATIONS.scene6RingCenter;
const RING_RADIUS = 4.4;

// ScrollControls repoints R3F's events target at its own internal scrolling
// div, and drei's <Html> attaches there by default — so an unadorned <Html>
// ends up positioned relative to the top of ~9900px of scrolled content
// instead of the viewport, landing it thousands of pixels offscreen. Portal
// it to <body> directly to sidestep that scrolling container entirely.
const bodyPortal = { current: typeof document !== "undefined" ? document.body : null };

const SCHEDULE = [
  "Kickoff",
  "Mentor Round 1",
  "Midpoint Check-in",
  "Mentor Round 2",
  "Submission Lock",
  "Judging & Results"
];

function pointOnRing(angleRad) {
  return [CENTER[0] + Math.cos(angleRad) * RING_RADIUS, CENTER[1] + Math.sin(angleRad) * RING_RADIUS, CENTER[2]];
}

function SchedulePoint({ label, angleRad }) {
  const matRef = useRef();
  const meshRef = useRef();
  const labelRef = useRef();
  const [x, y, z] = pointOnRing(angleRad);
  const worldPos = useMemo(() => new THREE.Vector3(x, y, z), [x, y, z]);
  const toPoint = useRef(new THREE.Vector3());
  const camForward = useRef(new THREE.Vector3());

  useFrame((state) => {
    toPoint.current.copy(worldPos).sub(state.camera.position).normalize();
    state.camera.getWorldDirection(camForward.current);
    const dot = toPoint.current.dot(camForward.current);
    const brightness = THREE.MathUtils.smoothstep(dot, 0.2, 0.85);

    // drei's <Html> renders outside the WebGL pipeline, so it ignores
    // Three's fog entirely — fade it manually by camera distance to match
    // how the rest of the world recedes, or it stays fully legible (and,
    // clustered near the ring's vanishing point, unreadable) from clear
    // across the map.
    const dist = state.camera.position.distanceTo(worldPos);
    const fogFactor = 1 - THREE.MathUtils.smoothstep(dist, 25, 55);

    if (matRef.current) matRef.current.opacity = (0.35 + brightness * 0.65) * fogFactor;
    if (meshRef.current) meshRef.current.scale.setScalar(0.7 + brightness * 0.6);
    if (labelRef.current) {
      labelRef.current.style.opacity = String((0.25 + brightness * 0.75) * fogFactor);
      labelRef.current.style.display = fogFactor < 0.02 ? "none" : "block";
    }
  });

  return (
    <group position={[x, y, z]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial ref={matRef} color="#00f6ff" transparent opacity={0.4} />
      </mesh>
      <Html center distanceFactor={14} portal={bodyPortal} style={{ pointerEvents: "none" }}>
        <div ref={labelRef} className="timeline-label">
          {label}
        </div>
      </Html>
    </group>
  );
}

export default function Scene6Timeline({ reducedMotion }) {
  const pulseRef = useRef();

  const points = useMemo(
    () => SCHEDULE.map((label, i) => ({ label, angleRad: (i / SCHEDULE.length) * Math.PI * 2 })),
    []
  );

  useFrame((state) => {
    if (reducedMotion || !pulseRef.current) return;
    const angle = state.clock.getElapsedTime() * 0.6;
    pulseRef.current.position.set(
      CENTER[0] + Math.cos(angle) * RING_RADIUS,
      CENTER[1] + Math.sin(angle) * RING_RADIUS,
      CENTER[2]
    );
  });

  return (
    <group>
      <mesh position={CENTER}>
        <torusGeometry args={[RING_RADIUS, 0.06, 10, 72]} />
        <meshBasicMaterial color="#020404" transparent opacity={0.6} />
        <Edges color="#00f6ff" />
      </mesh>

      {points.map((p) => (
        <SchedulePoint key={p.label} label={p.label} angleRad={p.angleRad} />
      ))}

      {!reducedMotion && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshBasicMaterial color="#ff6a00" />
        </mesh>
      )}
    </group>
  );
}
