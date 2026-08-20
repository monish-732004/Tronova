import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text, Edges } from "@react-three/drei";
import { STATIONS } from "../CameraRig";

const BASE = STATIONS.scene7Pedestals;

const TIERS = [
  { rank: "2ND", amount: "₹5,000", x: -3.1, h: 2.2, gold: false },
  { rank: "1ST", amount: "₹10,000", x: 0, h: 3.3, gold: true },
  { rank: "3RD", amount: "₹2,500", x: 3.1, h: 1.6, gold: false }
];

function Crown({ x, y }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.4;
  });
  return (
    <mesh ref={ref} position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.03, 8, 40]} />
      <meshBasicMaterial color="#ff6a00" transparent opacity={0.85} />
    </mesh>
  );
}

export default function Scene7Prizes() {
  return (
    <group>
      {TIERS.map((tier) => (
        <group key={tier.rank} position={[BASE[0] + tier.x, BASE[1], BASE[2]]}>
          <mesh position={[0, tier.h / 2, 0]}>
            <cylinderGeometry args={[0.9, 1.05, tier.h, 24]} />
            <meshBasicMaterial color="#020404" transparent opacity={tier.gold ? 0.75 : 0.55} />
            <Edges color={tier.gold ? "#ff6a00" : "#00f6ff"} />
          </mesh>
          <Text position={[0, tier.h + 0.55, 0]} fontSize={0.15} color="#93c9cd" anchorX="center" anchorY="middle">
            {tier.rank} PROTOCOL
          </Text>
          <Text
            position={[0, tier.h + 0.9, 0]}
            fontSize={tier.gold ? 0.34 : 0.26}
            color={tier.gold ? "#ff6a00" : "#00f6ff"}
            anchorX="center"
            anchorY="middle"
          >
            {tier.amount}
          </Text>
          {tier.gold && <Crown x={0} y={tier.h + 1.35} />}
        </group>
      ))}
    </group>
  );
}
