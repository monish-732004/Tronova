import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Accelerating heartbeat: 3 pulses, each period shorter than the last.
const PULSE_PERIODS = [1.05, 0.85, 0.65];
const CUMULATIVE = PULSE_PERIODS.reduce((acc, p, i) => [...acc, (acc[i] || 0) + p], []);
const TOTAL = CUMULATIVE[CUMULATIVE.length - 1];

export default function Scene1Void({ gridRef, reducedMotion, onBoot }) {
  const meshRef = useRef();
  const matRef = useRef();
  const [visible, setVisible] = useState(!reducedMotion);
  const started = useRef(false);
  const booted = useRef(false);

  useFrame((state) => {
    if (reducedMotion || booted.current) return;
    if (!started.current) started.current = performance.now();
    const elapsed = (performance.now() - started.current) / 1000;

    if (elapsed < TOTAL) {
      let periodIndex = 0;
      while (periodIndex < CUMULATIVE.length - 1 && elapsed > CUMULATIVE[periodIndex]) periodIndex++;
      const periodStart = periodIndex === 0 ? 0 : CUMULATIVE[periodIndex - 1];
      const period = PULSE_PERIODS[periodIndex];
      const local = (elapsed - periodStart) / period;
      const wave = Math.abs(Math.sin(local * Math.PI));
      const scale = 0.06 + wave * 0.16;
      if (meshRef.current) meshRef.current.scale.setScalar(scale);
      if (matRef.current) matRef.current.opacity = 0.5 + wave * 0.5;
    } else if (!booted.current) {
      booted.current = true;
      if (gridRef.current) gridRef.current.boot();
      if (onBoot) onBoot();
      setTimeout(() => setVisible(false), 400);
    }
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={[0, 1, 0]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshBasicMaterial ref={matRef} color="#00f6ff" transparent opacity={1} />
    </mesh>
  );
}
