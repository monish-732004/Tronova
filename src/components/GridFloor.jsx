import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTronovaStore } from "../state/useTronovaStore";

const VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec2 uMouse;
  uniform float uHoverRadius;
  uniform vec3 uRipple; // x, z, startTime (seconds, same clock as uTime)
  uniform float uRevealStart; // seconds (same clock as uTime), or far future if untriggered
  uniform vec2 uRevealOrigin;

  float gridLine(vec2 coord, float spacing) {
    vec2 c = coord / spacing;
    vec2 g = abs(fract(c - 0.5) - 0.5) / max(fwidth(c), 0.0001);
    return 1.0 - clamp(min(g.x, g.y), 0.0, 1.0);
  }

  void main() {
    vec2 coord = vWorldPos.xz;
    float line = gridLine(coord, 2.0);

    float distCenter = length(coord);
    float centerFade = smoothstep(90.0, 6.0, distCenter) * 0.3;
    float base = line * (0.12 + centerFade);

    float distMouse = length(coord - uMouse);
    float hotspot = smoothstep(uHoverRadius, 0.0, distMouse) * 0.85;
    base += line * hotspot;

    float age = uTime - uRipple.z;
    if (age > 0.0 && age < 1.4) {
      float radius = age * 10.0;
      float band = 1.0 - smoothstep(0.0, 1.6, abs(length(coord - uRipple.xy) - radius));
      float fade = clamp(1.0 - age / 1.4, 0.0, 1.0);
      base += line * band * fade * 1.6;
    }

    // Scene 10: a wave of light travels outward from the console and
    // sweeps across the whole floor as it passes each point.
    float revealAge = uTime - uRevealStart;
    float revealDist = length(coord - uRevealOrigin);
    float revealArrival = revealDist / 90.0;
    float revealLocal = revealAge - revealArrival;
    float revealBoost = smoothstep(0.0, 0.35, revealLocal) * (1.0 - smoothstep(0.35, 1.25, revealLocal));
    base += line * revealBoost * 1.3;

    vec3 finalColor = uColor * clamp(base, 0.0, 1.9);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const GridFloor = forwardRef(function GridFloor({ reducedMotion }, ref) {
  const meshRef = useRef();
  const bootStart = useRef(reducedMotion ? 0 : null);
  const epoch = useRef(performance.now());

  // The plane is shifted (via the geometry, not the mesh transform) so it
  // covers the whole -Z journey while the mesh's own pivot stays at world
  // origin — that pivot is what Scene 1's boot-in scale animation bursts
  // outward from, matching the seed pulse's position.
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(320, 340, 2, 2);
    g.translate(0, -110, 0);
    return g;
  }, []);

  const setPointerWorld = useTronovaStore((s) => s.setPointerWorld);
  const spawnGridRipple = useTronovaStore((s) => s.spawnGridRipple);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Vector3(0, 246 / 255, 1) },
      uMouse: { value: new THREE.Vector2(9999, 9999) },
      uHoverRadius: { value: 3.2 },
      uRipple: { value: new THREE.Vector3(0, 0, -1000) },
      uRevealStart: { value: 100000 },
      uRevealOrigin: { value: new THREE.Vector2(0, -218) }
    }),
    []
  );

  useImperativeHandle(ref, () => ({
    boot: () => {
      bootStart.current = performance.now();
    }
  }));

  useFrame(() => {
    const elapsed = (performance.now() - epoch.current) / 1000;
    uniforms.uTime.value = elapsed;

    if (bootStart.current !== null && meshRef.current) {
      const k = Math.min(1, (performance.now() - bootStart.current) / 1500);
      const eased = 1 - Math.pow(1 - k, 3);
      meshRef.current.scale.setScalar(reducedMotion ? 1 : Math.max(0.001, eased));
    }

    const pw = useTronovaStore.getState().pointerWorld;
    uniforms.uMouse.value.set(pw.x, pw.z);

    const ripple = useTronovaStore.getState().gridClickRipple;
    if (ripple) {
      const rippleElapsed = (ripple.t0 - epoch.current) / 1000;
      uniforms.uRipple.value.set(ripple.x, ripple.z, rippleElapsed);
    }

    const revealPulseAt = useTronovaStore.getState().revealPulseAt;
    if (revealPulseAt && uniforms.uRevealStart.value > 99999) {
      uniforms.uRevealStart.value = (revealPulseAt - epoch.current) / 1000;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={reducedMotion ? 1 : 0.001}
      onPointerMove={(e) => setPointerWorld(e.point.x, e.point.z)}
      onPointerOut={() => setPointerWorld(9999, 9999)}
      onClick={(e) => {
        e.stopPropagation();
        spawnGridRipple(e.point.x, e.point.z);
      }}
    >
      <shaderMaterial uniforms={uniforms} vertexShader={VERT} fragmentShader={FRAG} />
    </mesh>
  );
});

export default GridFloor;
