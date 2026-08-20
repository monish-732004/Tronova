import { useMemo } from "react";
import { Sparkles, Edges } from "@react-three/drei";

const TOWER_COUNT = 9;

function useTowers() {
  return useMemo(() => {
    const towers = [];
    for (let i = 0; i < TOWER_COUNT; i++) {
      const z = -22 - Math.random() * 55;
      const x = (Math.random() - 0.5) * 90;
      const h = 6 + Math.random() * 22;
      const w = 1.4 + Math.random() * 2.6;
      const kind = Math.random() > 0.5 ? "box" : "cylinder";
      const color = Math.random() > 0.8 ? "#ff6a00" : "#00f6ff";
      towers.push({ key: i, x, z, h, w, kind, color });
    }
    return towers;
  }, []);
}

export default function Scene4Invitation({ reducedMotion, lowPower }) {
  const towers = useTowers();

  return (
    <group>
      {towers.map((tw) => (
        <mesh key={tw.key} position={[tw.x, tw.h / 2, tw.z]}>
          {tw.kind === "box" ? (
            <boxGeometry args={[tw.w, tw.h, tw.w]} />
          ) : (
            <cylinderGeometry args={[tw.w * 0.5, tw.w * 0.5, tw.h, 6]} />
          )}
          <meshBasicMaterial color="#020404" transparent opacity={0.5} />
          <Edges color={tw.color} />
        </mesh>
      ))}

      {!reducedMotion && (
        <Sparkles
          count={lowPower ? 90 : 320}
          scale={[100, 36, 90]}
          position={[0, 16, -55]}
          size={2.2}
          speed={0.4}
          color="#00f6ff"
        />
      )}
    </group>
  );
}
