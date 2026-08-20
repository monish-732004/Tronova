import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";
import { useTronovaStore } from "../state/useTronovaStore";

// World "stations" each scene's 3D content is built around — keep in sync
// with the scene components themselves.
export const STATIONS = {
  scene5DiscCenter: [0, 2.6, -90],
  scene6RingCenter: [0, 5, -128],
  scene6RingRadius: 14,
  scene7Pedestals: [0, 0, -158],
  scene8Sponsors: [0, 0, -190],
  scene9Console: [0, 0, -218]
};

function orbitArc(center, radius, y, fromDeg, toDeg, tStart, tEnd, steps, look) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const deg = THREE.MathUtils.lerp(fromDeg, toDeg, k);
    const rad = THREE.MathUtils.degToRad(deg);
    const x = center[0] + Math.sin(rad) * radius;
    const z = center[2] + Math.cos(rad) * radius;
    pts.push({ t: THREE.MathUtils.lerp(tStart, tEnd, k), pos: [x, y, z], look });
  }
  return pts;
}

const KEYFRAMES = [
  // Scene 1 — the void, close on the seed pulse
  { t: 0.0, pos: [0, 1.6, 6], look: [0, 1, 0] },
  { t: 0.06, pos: [0, 1.7, 5.4], look: [0, 1, 0] },
  // Scene 2 — pull back as the robot assembles
  { t: 0.09, pos: [0, 3.4, 9], look: [0, 1.4, 0] },
  { t: 0.18, pos: [0, 3.6, 8.2], look: [0, 1.8, -1] },
  // Scene 3 — rise to frame the title
  { t: 0.2, pos: [0, 4.6, 10.5], look: [0, 3.4, -3] },
  { t: 0.28, pos: [0, 5.0, 11.5], look: [0, 3.8, -4] },

  // Scene 4 — pull back further, then fly forward low over the grid
  { t: 0.31, pos: [0, 6.2, 4], look: [0, 4, -20] },
  { t: 0.38, pos: [0, 6.5, -50], look: [0, 4.2, -80] },

  // Scene 5 — arrive and slow at the track-disc cluster
  { t: 0.44, pos: [0, 4.4, -76], look: [0, 3, -90] },
  { t: 0.5, pos: [0, 3.6, -83], look: [0, 2.6, -90] },

  // transition toward the timeline ring, then orbit it
  { t: 0.53, pos: [0, 5, STATIONS.scene6RingCenter[2] + 14], look: STATIONS.scene6RingCenter },
  ...orbitArc(STATIONS.scene6RingCenter, STATIONS.scene6RingRadius, 5, 0, 100, 0.53, 0.6, 8, STATIONS.scene6RingCenter),

  // Scene 7 — descend toward the prize pedestals
  { t: 0.66, pos: [0, 3.2, -142], look: [0, 2, -158] },
  { t: 0.72, pos: [0, 2.4, -150], look: [0, 2.4, -159] },

  // Scene 8 — pan laterally across the sponsor wall
  { t: 0.75, pos: [-15, 3, -186], look: [-15, 2.4, -190] },
  { t: 0.8, pos: [15, 3, -186], look: [15, 2.4, -190] },

  // Scene 9 — arrive and hold at the console
  { t: 0.86, pos: [0, 3.2, -208], look: [0, 2.6, -218] },
  { t: 0.92, pos: [0, 3.4, -210], look: [0, 2.6, -218] },
  { t: 1.0, pos: [0, 3.4, -210], look: [0, 2.6, -218] }
];

// Scene 10's reveal shot — a high wide angle taking in the whole corridor.
const REVEAL_POS = new THREE.Vector3(0, 95, 30);
const REVEAL_LOOK = new THREE.Vector3(0, 5, -150);

function sampleKeyframes(p) {
  let i = 0;
  while (i < KEYFRAMES.length - 2 && p > KEYFRAMES[i + 1].t) i++;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const span = Math.max(0.0001, b.t - a.t);
  let local = THREE.MathUtils.clamp((p - a.t) / span, 0, 1);
  local = local * local * (3 - 2 * local); // smoothstep easing
  const pos = new THREE.Vector3().fromArray(a.pos).lerp(new THREE.Vector3().fromArray(b.pos), local);
  const look = new THREE.Vector3().fromArray(a.look).lerp(new THREE.Vector3().fromArray(b.look), local);
  return { pos, look };
}

export default function CameraRig({ reducedMotion }) {
  const scroll = useScroll();
  const setScrollProgress = useTronovaStore((s) => s.setScrollProgress);
  const setScrollEl = useTronovaStore((s) => s.setScrollEl);
  const lookRef = useRef(new THREE.Vector3(0, 1, 0));
  const initialized = useRef(false);

  useEffect(() => {
    if (scroll.el) setScrollEl(scroll.el);
  }, [scroll.el, setScrollEl]);

  useFrame((state, delta) => {
    const formSubmitted = useTronovaStore.getState().formSubmitted;

    if (formSubmitted) {
      const smoothing = reducedMotion ? 1 : 1 - Math.pow(0.00005, delta);
      state.camera.position.lerp(REVEAL_POS, smoothing);
      lookRef.current.lerp(REVEAL_LOOK, smoothing);
      state.camera.lookAt(lookRef.current);
      return;
    }

    const p = scroll.offset;
    setScrollProgress(p);
    const { pos, look } = sampleKeyframes(p);

    if (reducedMotion || !initialized.current) {
      state.camera.position.copy(pos);
      lookRef.current.copy(look);
      initialized.current = true;
    } else {
      const smoothing = 1 - Math.pow(0.0005, delta);
      state.camera.position.lerp(pos, smoothing);
      lookRef.current.lerp(look, smoothing);
    }
    state.camera.lookAt(lookRef.current);
  });

  return null;
}
