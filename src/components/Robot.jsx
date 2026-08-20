import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, Trail } from "@react-three/drei";
import * as THREE from "three";
import { useTronovaStore } from "../state/useTronovaStore";
import { STATIONS } from "./CameraRig";

const CYAN = "#00f6ff";
const DARK = "#020404";
const ARM_RIGHT_REST = THREE.MathUtils.degToRad(-8);
const SCENE4_START = 0.285;
const SCENE9_START = 0.8;
const FOLLOW_OFFSET = new THREE.Vector3(2.1, -1.1, 3.4); // camera-local: right, down, behind
const STATION_POS = new THREE.Vector3(STATIONS.scene9Console[0] - 2.3, 0, STATIONS.scene9Console[2] + 2.4);

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Part configs: rest transform + assembly stagger window (seconds)
const PART_CONFIG = {
  legs: { restPos: [0, 0, 0], delay: 0.0, duration: 0.4 },
  torso: { restPos: [0, 0.95, 0], delay: 0.3, duration: 0.4 },
  armLeft: { restPos: [-0.56, 1.5, 0], delay: 0.6, duration: 0.4 },
  armRight: { restPos: [0.56, 1.5, 0], delay: 0.6, duration: 0.4 },
  head: { restPos: [0, 1.82, 0], delay: 0.9, duration: 0.4 }
};

function randomOffscreenOffset() {
  const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.5 + 0.3, Math.random() - 0.5).normalize();
  return dir.multiplyScalar(8 + Math.random() * 5);
}

const Robot = forwardRef(function Robot({ position = [0, 0, 0], reducedMotion = false }, ref) {
  const rootRef = useRef();
  const legsRef = useRef();
  const torsoRef = useRef();
  const armLeftRef = useRef();
  const armRightRef = useRef();
  const headRef = useRef();
  const handRef = useRef();
  const eyesRef = useRef();
  const eyeMatL = useRef();
  const eyeMatR = useRef();
  const ringRef = useRef();
  const ringMatRef = useRef();

  const [phase, setPhase] = useState(reducedMotion ? "idle" : "pending");
  const [showTrail, setShowTrail] = useState(false);
  const timers = useRef({ assembleStart: null, flickerStart: null, waveStart: null, ringStart: null, saluteStart: null });
  const targetPosScratch = useRef(new THREE.Vector3());
  const offsetScratch = useRef(new THREE.Vector3());

  const startOffsets = useMemo(
    () => ({
      legs: randomOffscreenOffset(),
      torso: randomOffscreenOffset(),
      armLeft: randomOffscreenOffset(),
      armRight: randomOffscreenOffset(),
      head: randomOffscreenOffset()
    }),
    []
  );

  function startWave() {
    timers.current.waveStart = performance.now();
    setPhase("waving");
    setShowTrail(true);
  }

  function startSalute() {
    if (reducedMotion) return;
    timers.current.saluteStart = performance.now();
    setPhase("saluting");
    setShowTrail(true);
  }

  useImperativeHandle(ref, () => ({
    assemble: () => {
      if (timers.current.assembleStart !== null) return;
      // seed every part at its off-screen start position *before* becoming
      // visible, so the first rendered frame shows the pre-assembly pose
      // rather than a flash of the fully-formed rest pose
      [
        ["legs", legsRef],
        ["torso", torsoRef],
        ["armLeft", armLeftRef],
        ["armRight", armRightRef],
        ["head", headRef]
      ].forEach(([key, partRef]) => {
        if (partRef.current) {
          partRef.current.position.copy(startOffsets[key]);
          partRef.current.scale.setScalar(0.3);
        }
      });
      timers.current.assembleStart = performance.now();
      setPhase("assembling");
    },
    wave: () => startWave(),
    salute: () => startSalute(),
    getPhase: () => phase
  }));

  useFrame((state, delta) => {
    const now = performance.now();
    const t = state.clock.getElapsedTime();

    if (phase === "assembling" && timers.current.assembleStart !== null) {
      const elapsed = (now - timers.current.assembleStart) / 1000;
      let allDone = true;
      [
        ["legs", legsRef],
        ["torso", torsoRef],
        ["armLeft", armLeftRef],
        ["armRight", armRightRef],
        ["head", headRef]
      ].forEach(([key, partRef]) => {
        const cfg = PART_CONFIG[key];
        const local = THREE.MathUtils.clamp((elapsed - cfg.delay) / cfg.duration, 0, 1);
        if (local < 1) allDone = false;
        const eased = easeOutCubic(local);
        const start = startOffsets[key];
        const rest = cfg.restPos;
        if (partRef.current) {
          partRef.current.position.set(
            start.x * (1 - eased) + rest[0] * eased,
            start.y * (1 - eased) + rest[1] * eased,
            start.z * (1 - eased) + rest[2] * eased
          );
          partRef.current.scale.setScalar(0.3 + 0.7 * eased);
        }
      });

      if (allDone && timers.current.flickerStart === null) {
        timers.current.flickerStart = now;
        timers.current.ringStart = now;
      }
    }

    // eye flicker on head lock-in, then continuous scan afterward
    if (timers.current.flickerStart !== null) {
      const fe = (now - timers.current.flickerStart) / 1000;
      let intensity = 1;
      if (fe < 0.4) {
        const stops = [0, 0, 1, 0.15, 0.3, 0.3, 0.4, 1];
        for (let i = 0; i < stops.length - 2; i += 2) {
          if (fe >= stops[i] && fe <= stops[i + 2]) {
            const k = (fe - stops[i]) / (stops[i + 2] - stops[i] || 1);
            intensity = THREE.MathUtils.lerp(stops[i + 1], stops[i + 3], k);
            break;
          }
        }
      }
      if (eyeMatL.current) eyeMatL.current.opacity = intensity;
      if (eyeMatR.current) eyeMatR.current.opacity = intensity;

      if (fe > 0.5 && phase === "assembling") {
        setPhase("waving");
        timers.current.waveStart = now;
        setShowTrail(true);
      }
    }

    // expanding ring pulse from assembly-complete
    if (timers.current.ringStart !== null && ringRef.current && ringMatRef.current) {
      const re = (now - timers.current.ringStart) / 1000;
      if (re < 1.2) {
        const eased = easeOutCubic(Math.min(1, re / 1.2));
        ringRef.current.scale.setScalar(0.01 + eased * 15);
        ringMatRef.current.opacity = Math.max(0, 1 - eased);
      } else {
        ringMatRef.current.opacity = 0;
      }
    }

    // wave: arm swings -30deg to +60deg (from rest), 3 cycles over ~1.8s
    if (phase === "waving" && timers.current.waveStart !== null && armRightRef.current) {
      const we = (now - timers.current.waveStart) / 1000;
      const raiseDur = 0.35,
        cycleDur = 1.5,
        lowerDur = 0.35;
      const deg = THREE.MathUtils.degToRad;
      if (we < raiseDur) {
        const k = easeOutCubic(we / raiseDur);
        armRightRef.current.rotation.z = THREE.MathUtils.lerp(0, deg(60), k);
      } else if (we < raiseDur + cycleDur) {
        const k = (we - raiseDur) / cycleDur;
        armRightRef.current.rotation.z = deg(60) + Math.sin(k * Math.PI * 2 * 3) * deg(25);
      } else if (we < raiseDur + cycleDur + lowerDur) {
        const k = (we - raiseDur - cycleDur) / lowerDur;
        armRightRef.current.rotation.z = THREE.MathUtils.lerp(deg(60), ARM_RIGHT_REST, k);
      } else {
        armRightRef.current.rotation.z = ARM_RIGHT_REST;
        setPhase("idle");
        setShowTrail(false);
      }
    }

    // salute: extend arm, spin the whole body a full turn (the trail closes
    // into a ring around the robot), then relax
    if (phase === "saluting" && timers.current.saluteStart !== null && rootRef.current && armRightRef.current) {
      const se = (now - timers.current.saluteStart) / 1000;
      const raiseDur = 0.3,
        spinDur = 1.4,
        lowerDur = 0.35;
      const deg = THREE.MathUtils.degToRad;
      if (se < raiseDur) {
        armRightRef.current.rotation.z = THREE.MathUtils.lerp(ARM_RIGHT_REST, deg(-95), easeOutCubic(se / raiseDur));
      } else {
        armRightRef.current.rotation.z = deg(-95);
      }
      if (se >= raiseDur && se < raiseDur + spinDur) {
        rootRef.current.rotation.y = ((se - raiseDur) / spinDur) * Math.PI * 2;
      }
      if (se >= raiseDur + spinDur) {
        rootRef.current.rotation.y = 0;
        const k = easeOutCubic(Math.min(1, (se - raiseDur - spinDur) / lowerDur));
        armRightRef.current.rotation.z = THREE.MathUtils.lerp(deg(-95), ARM_RIGHT_REST, k);
      }
      if (se > raiseDur + spinDur + lowerDur) {
        setPhase("idle");
        setShowTrail(false);
      }
    }

    if (phase === "idle" && rootRef.current) {
      const bob = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.08;

      if (reducedMotion) {
        rootRef.current.position.set(position[0], position[1], position[2]);
      } else {
        const scrollProgress = useTronovaStore.getState().scrollProgress;
        const formSubmitted = useTronovaStore.getState().formSubmitted;
        const target = targetPosScratch.current;

        if (formSubmitted || scrollProgress >= SCENE9_START) {
          target.copy(STATION_POS);
        } else if (scrollProgress >= SCENE4_START) {
          const offset = offsetScratch.current.copy(FOLLOW_OFFSET).applyQuaternion(state.camera.quaternion);
          target.copy(state.camera.position).add(offset);
        } else {
          target.set(position[0], position[1], position[2]);
        }
        target.y += bob;
        rootRef.current.position.lerp(target, Math.min(1, delta * 2.2));
      }

      if (eyesRef.current && !reducedMotion) {
        eyesRef.current.position.x = Math.sin(t * 1.8) * 0.06;
      }

      if (!reducedMotion && headRef.current) {
        const scrollProgress = useTronovaStore.getState().scrollProgress;
        const formSubmitted = useTronovaStore.getState().formSubmitted;
        const attentive = formSubmitted || scrollProgress >= SCENE9_START;
        const targetYaw = attentive ? 0 : THREE.MathUtils.clamp(state.pointer.x * 0.35, -0.35, 0.35);
        const targetPitch = attentive ? 0 : THREE.MathUtils.clamp(-state.pointer.y * 0.18, -0.18, 0.18);
        headRef.current.rotation.y += (targetYaw - headRef.current.rotation.y) * Math.min(1, delta * 4);
        headRef.current.rotation.x += (targetPitch - headRef.current.rotation.x) * Math.min(1, delta * 4);
        if (armLeftRef.current) {
          armLeftRef.current.rotation.z = -0.15 + Math.sin(t * 0.9 + 1.4) * 0.03;
        }
      }
    }
  });

  return (
    <group ref={rootRef} position={position} visible={phase !== "pending"}>
      <group ref={ringRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.85, 1, 48]} />
          <meshBasicMaterial ref={ringMatRef} color={CYAN} transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <group ref={legsRef} position={PART_CONFIG.legs.restPos}>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.4, 0]}>
            <boxGeometry args={[0.2, 0.8, 0.2]} />
            <meshBasicMaterial color={DARK} />
            <Edges color={CYAN} />
          </mesh>
        ))}
      </group>

      <group ref={torsoRef} position={PART_CONFIG.torso.restPos}>
        <mesh>
          <boxGeometry args={[0.95, 1.0, 0.5]} />
          <meshBasicMaterial color={DARK} />
          <Edges color={CYAN} />
        </mesh>
        <mesh position={[0, 0.08, 0.27]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>
      </group>

      <group ref={armLeftRef} position={PART_CONFIG.armLeft.restPos}>
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[0.16, 0.7, 0.16]} />
          <meshBasicMaterial color={DARK} />
          <Edges color={CYAN} />
        </mesh>
        <mesh position={[0, -0.72, 0]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>
      </group>

      <group ref={armRightRef} position={PART_CONFIG.armRight.restPos}>
        {showTrail ? (
          <Trail width={2.2} length={5} color={CYAN} attenuation={(t2) => t2 * t2} target={handRef}>
            <mesh ref={handRef} position={[0, -0.72, 0]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshBasicMaterial color={CYAN} />
            </mesh>
          </Trail>
        ) : (
          <mesh ref={handRef} position={[0, -0.72, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshBasicMaterial color={CYAN} />
          </mesh>
        )}
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[0.16, 0.7, 0.16]} />
          <meshBasicMaterial color={DARK} />
          <Edges color={CYAN} />
        </mesh>
      </group>

      <group ref={headRef} position={PART_CONFIG.head.restPos}>
        <mesh>
          <boxGeometry args={[0.68, 0.48, 0.48]} />
          <meshBasicMaterial color={DARK} />
          <Edges color={CYAN} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
          <meshBasicMaterial color={CYAN} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#ff6a00" />
        </mesh>
        <group ref={eyesRef}>
          <mesh position={[-0.16, 0.02, 0.25]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshBasicMaterial ref={eyeMatL} color={CYAN} transparent opacity={1} />
          </mesh>
          <mesh position={[0.16, 0.02, 0.25]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshBasicMaterial ref={eyeMatR} color={CYAN} transparent opacity={1} />
          </mesh>
        </group>
      </group>
    </group>
  );
});

export default Robot;
