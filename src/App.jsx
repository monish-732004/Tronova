import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from "@react-three/postprocessing";

import CameraRig from "./components/CameraRig";
import GridFloor from "./components/GridFloor";
import Robot from "./components/Robot";
import CustomCursor from "./components/CustomCursor";
import HUDCopy from "./components/HUDCopy";
import RegistrationForm from "./components/RegistrationForm";
import SuccessOverlay from "./components/SuccessOverlay";
import SkipLink from "./components/SkipLink";
import StaticFallback from "./components/fallback/StaticFallback";
import Scene1Void from "./components/scenes/Scene1Void";
import Scene2Robot from "./components/scenes/Scene2Robot";
import Scene3Title from "./components/scenes/Scene3Title";
import Scene4Invitation from "./components/scenes/Scene4Invitation";
import Scene5Tracks from "./components/scenes/Scene5Tracks";
import Scene6Timeline from "./components/scenes/Scene6Timeline";
import Scene7Prizes from "./components/scenes/Scene7Prizes";
import Scene8Sponsors from "./components/scenes/Scene8Sponsors";
import Scene9Console from "./components/scenes/Scene9Console";
import { useTronovaStore } from "./state/useTronovaStore";

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

function detectLowPower() {
  return (
    window.matchMedia("(max-width: 760px)").matches ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    /Mobi|Android/i.test(navigator.userAgent)
  );
}

export default function App() {
  const [webglSupported] = useState(detectWebGL);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lowPower = useMemo(detectLowPower, []);
  const setEnv = useTronovaStore((s) => s.setEnv);

  const gridRef = useRef();
  const robotRef = useRef();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    setEnv({ reducedMotion: mq.matches, webglSupported });
    const onChange = (e) => {
      setReducedMotion(e.matches);
      setEnv({ reducedMotion: e.matches });
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setEnv, webglSupported]);

  if (!webglSupported) {
    return <StaticFallback />;
  }

  return (
    <>
      <SkipLink />
      <CustomCursor />
      <HUDCopy />
      <RegistrationForm variant="canvas" />
      <SuccessOverlay robotRef={robotRef} />

      <Canvas
        camera={{ fov: 50, position: [0, 1.6, 6], near: 0.1, far: 260 }}
        dpr={[1, lowPower ? 1.5 : 2]}
        gl={{ antialias: !lowPower, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#000000"]} />
        <fog attach="fog" args={["#000000", 10, lowPower ? 45 : 70]} />
        <ambientLight intensity={0.2} />

        <ScrollControls pages={10} damping={reducedMotion ? 0 : 0.2}>
          <CameraRig reducedMotion={reducedMotion} />
          <GridFloor ref={gridRef} reducedMotion={reducedMotion} />
          <Robot ref={robotRef} position={[0, 0, 1.4]} reducedMotion={reducedMotion} />

          <Scene1Void gridRef={gridRef} reducedMotion={reducedMotion} />
          <Scene2Robot robotRef={robotRef} reducedMotion={reducedMotion} />
          <Scene3Title reducedMotion={reducedMotion} />
          <Scene4Invitation reducedMotion={reducedMotion} lowPower={lowPower} />
          <Scene5Tracks reducedMotion={reducedMotion} />
          <Scene6Timeline reducedMotion={reducedMotion} />
          <Scene7Prizes />
          <Scene8Sponsors reducedMotion={reducedMotion} />
          <Scene9Console />
        </ScrollControls>

        {/* Bloom/vignette are static effects, not motion — they stay on under
            prefers-reduced-motion. Only the animated camera path, particles,
            robot animation, and cursor trail are gated by reducedMotion. */}
        {!lowPower && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={1.1} luminanceThreshold={0.15} luminanceSmoothing={0.4} mipmapBlur radius={0.6} />
            {!reducedMotion && <ChromaticAberration offset={[0.0007, 0.0007]} />}
            <Vignette eskil={false} offset={0.15} darkness={0.9} />
          </EffectComposer>
        )}
        {lowPower && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.8} luminanceThreshold={0.2} mipmapBlur radius={0.4} />
          </EffectComposer>
        )}
      </Canvas>
    </>
  );
}
