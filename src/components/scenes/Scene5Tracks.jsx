import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useTronovaStore } from "../../state/useTronovaStore";
import { STATIONS } from "../CameraRig";

export const TRACKS = [
  { id: "a11y", name: "Accessibility & Inclusive Design" },
  { id: "ai-hci", name: "AI-Human Interaction" },
  { id: "arxr", name: "AR / XR Interfaces" },
  { id: "healthux", name: "Healthcare UX" },
  { id: "edtech", name: "EdTech & Learning Interfaces" }
];

const CENTER = STATIONS.scene5DiscCenter;
const RADIUS = 5.6;
const SPREAD_DEG = 100;

function Disc({ track, angleDeg, reducedMotion }) {
  const groupRef = useRef();
  const spinRef = useRef();
  const rimMatRef = useRef();
  const [hovered, setHovered] = useState(false);
  const lockPulse = useRef(0);
  const prevSelected = useRef(false);

  const rad = THREE.MathUtils.degToRad(angleDeg);
  const x = CENTER[0] + Math.sin(rad) * RADIUS;
  const z = CENTER[2] - Math.cos(rad) * RADIUS;

  useFrame((state, delta) => {
    const selected = useTronovaStore.getState().selectedTrack?.id === track.id;
    if (selected && !prevSelected.current) lockPulse.current = 1;
    prevSelected.current = selected;

    if (spinRef.current && !reducedMotion) {
      spinRef.current.rotation.z += delta * 0.35;
    }

    const targetTilt = hovered ? -0.32 : 0;
    const targetScale = (hovered ? 1.15 : 1) + lockPulse.current * 0.25;
    if (groupRef.current) {
      groupRef.current.rotation.x += (targetTilt - groupRef.current.rotation.x) * Math.min(1, delta * 6);
      const s = groupRef.current.scale.x + (targetScale - groupRef.current.scale.x) * Math.min(1, delta * 8);
      groupRef.current.scale.setScalar(s);
    }
    lockPulse.current = Math.max(0, lockPulse.current - delta * 1.6);

    if (rimMatRef.current) {
      const brightness = selected ? 1 : hovered ? 0.75 : 0.45;
      rimMatRef.current.opacity = brightness;
      rimMatRef.current.color.set(selected ? "#eafcff" : "#00f6ff");
    }
  });

  return (
    <group
      position={[x, CENTER[1], z]}
      rotation={[0, rad, 0]}
      onClick={(e) => {
        e.stopPropagation();
        useTronovaStore.getState().setSelectedTrack(track);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={groupRef}>
        <group ref={spinRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.75, 0.75, 0.1, 40]} />
            <meshBasicMaterial color="#020404" transparent opacity={0.7} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.8, 0.035, 8, 48]} />
            <meshBasicMaterial ref={rimMatRef} color="#00f6ff" transparent opacity={0.45} />
          </mesh>
        </group>
        <Text
          position={[0, 0, 0.08]}
          fontSize={0.16}
          maxWidth={1.15}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color="#eafcff"
        >
          {track.name}
        </Text>
      </group>
    </group>
  );
}

export default function Scene5Tracks({ reducedMotion }) {
  const angles = useMemo(() => {
    const n = TRACKS.length;
    return TRACKS.map((_, i) => -SPREAD_DEG / 2 + (SPREAD_DEG / (n - 1)) * i);
  }, []);

  return (
    <group>
      {TRACKS.map((track, i) => (
        <Disc key={track.id} track={track} angleDeg={angles[i]} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}
