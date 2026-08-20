import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTronovaStore } from "../../state/useTronovaStore";

const SCENE2_START = 0.085;

/**
 * Non-visual orchestrator: fires the robot's assemble sequence once the
 * scroll journey enters Scene 2's window. The Robot itself lives outside
 * this component (mounted once in App) so it can persist into later scenes.
 */
export default function Scene2Robot({ robotRef, reducedMotion }) {
  const triggered = useRef(reducedMotion);

  useFrame(() => {
    if (triggered.current) return;
    const p = useTronovaStore.getState().scrollProgress;
    if (p >= SCENE2_START) {
      triggered.current = true;
      robotRef.current?.assemble();
    }
  });

  return null;
}
