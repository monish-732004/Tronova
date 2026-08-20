import { useMemo } from "react";
import { Edges } from "@react-three/drei";
import { STATIONS } from "../CameraRig";

const BASE = STATIONS.scene9Console;

export default function Scene9Console() {
  const decorLines = useMemo(() => {
    const lines = [];
    for (let i = 1; i < 5; i++) lines.push({ key: `h${i}`, y: (i / 5) * 1.6 - 0.8, horizontal: true });
    for (let i = 1; i < 6; i++) lines.push({ key: `v${i}`, x: (i / 6) * 2.6 - 1.3, horizontal: false });
    return lines;
  }, []);

  return (
    <group position={[BASE[0], 1.35, BASE[2]]} rotation={[-0.18, 0, 0]}>
      <mesh>
        <boxGeometry args={[2.7, 1.7, 0.08]} />
        <meshBasicMaterial color="#020a0b" transparent opacity={0.85} />
        <Edges color="#00f6ff" />
      </mesh>
      {decorLines.map((l) =>
        l.horizontal ? (
          <mesh key={l.key} position={[0, l.y, 0.05]}>
            <boxGeometry args={[2.5, 0.006, 0.01]} />
            <meshBasicMaterial color="#00f6ff" transparent opacity={0.25} />
          </mesh>
        ) : (
          <mesh key={l.key} position={[l.x, 0, 0.05]}>
            <boxGeometry args={[0.006, 1.5, 0.01]} />
            <meshBasicMaterial color="#00f6ff" transparent opacity={0.25} />
          </mesh>
        )
      )}
      {/* pedestal */}
      <mesh position={[0, -1.15, 0.1]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.35, 0.7, 12]} />
        <meshBasicMaterial color="#020404" />
        <Edges color="#0a3a3f" />
      </mesh>
    </group>
  );
}
