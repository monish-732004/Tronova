import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useTronovaStore } from "../../state/useTronovaStore";

const SCENE3_START = 0.19;
const FONT_URL = "/fonts/orbitron-900.woff";
const WORD = "TRONOVA";
const LETTER_STEP = 1.0;
const FONT_SIZE = 1.5;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export default function Scene3Title({ reducedMotion }) {
  const letterGroupRefs = useRef([]);
  const ringRef = useRef();
  const ringMatRef = useRef();

  const triggered = useRef(reducedMotion);
  const igniteStart = useRef(reducedMotion ? 0 : null);
  const ringStart = useRef(null);

  const letters = useMemo(() => WORD.split(""), []);
  const totalWidth = (letters.length - 1) * LETTER_STEP;

  useFrame(() => {
    if (!triggered.current) {
      const p = useTronovaStore.getState().scrollProgress;
      if (p >= SCENE3_START) {
        triggered.current = true;
        igniteStart.current = performance.now();
      }
      return;
    }
    if (igniteStart.current === null) return;

    const elapsed = reducedMotion ? 999 : (performance.now() - igniteStart.current) / 1000;
    let allLit = true;
    letters.forEach((_, i) => {
      const delay = i * 0.08;
      const dur = 0.3;
      const local = THREE.MathUtils.clamp((elapsed - delay) / dur, 0, 1);
      if (local < 1) allLit = false;
      let scale = reducedMotion ? 1 : 0.001;
      if (!reducedMotion && local > 0) {
        scale = local < 0.6 ? THREE.MathUtils.lerp(0.001, 1.2, local / 0.6) : THREE.MathUtils.lerp(1.2, 1, (local - 0.6) / 0.4);
      }
      const g = letterGroupRefs.current[i];
      if (g) g.scale.setScalar(scale);
    });

    if (allLit && ringStart.current === null) {
      ringStart.current = performance.now();
    }

    if (ringStart.current !== null && ringRef.current && ringMatRef.current) {
      const re = (performance.now() - ringStart.current) / 1000;
      const dur = 2.2;
      if (re < dur) {
        const k = easeOutCubic(Math.min(1, re / dur));
        ringRef.current.scale.setScalar(0.1 + k * 60);
        ringMatRef.current.opacity = Math.max(0, 0.6 * (1 - k));
      } else {
        ringMatRef.current.opacity = 0;
      }
    }
  });

  return (
    <group position={[0, 3.6, -6]}>
      <group ref={ringRef} position={[0, -3.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[0.9, 1.05, 64]} />
          <meshBasicMaterial ref={ringMatRef} color="#00f6ff" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {letters.map((ch, i) => {
        const x = -totalWidth / 2 + i * LETTER_STEP;
        return (
          <group key={i} position={[x, 0, 0]} ref={(el) => (letterGroupRefs.current[i] = el)} scale={reducedMotion ? 1 : 0.001}>
            <Text font={FONT_URL} fontSize={FONT_SIZE} anchorX="center" anchorY="middle" color="#00f6ff">
              {ch}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
