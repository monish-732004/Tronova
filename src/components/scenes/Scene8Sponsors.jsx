import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Edges } from "@react-three/drei";
import { STATIONS } from "../CameraRig";

const BASE = STATIONS.scene8Sponsors;
const SPONSORS = ["NEXORA", "VECTOR LABS", "QUANTUM FORGE", "HELIX SYSTEMS", "APEX GRID", "ION WORKS"];

function Panel({ name, x, phase, reducedMotion }) {
  const edgesRef = useRef();
  useFrame((state) => {
    if (reducedMotion || !edgesRef.current) return;
    const pulse = 0.5 + Math.sin(state.clock.getElapsedTime() * 0.9 + phase) * 0.35;
    edgesRef.current.material.opacity = pulse;
  });

  return (
    <group position={[x, 2.1, BASE[2]]}>
      <mesh>
        <boxGeometry args={[2.1, 1.25, 0.06]} />
        <meshBasicMaterial color="#020404" />
        <Edges ref={edgesRef} color="#00f6ff" transparent opacity={0.7} />
      </mesh>
      <Text position={[0, 0, 0.05]} fontSize={0.19} color="#eafcff" anchorX="center" anchorY="middle" maxWidth={1.8} textAlign="center">
        {name}
      </Text>
    </group>
  );
}

export default function Scene8Sponsors({ reducedMotion }) {
  const spacing = 5.2;
  const startX = BASE[0] - (spacing * (SPONSORS.length - 1)) / 2;

  return (
    <group>
      {SPONSORS.map((name, i) => (
        <Panel key={name} name={name} x={startX + i * spacing} phase={i * 1.1} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}
