import { create } from "zustand";

export const useTronovaStore = create((set) => ({
  scrollProgress: 0,
  setScrollProgress: (p) => set({ scrollProgress: p }),

  // drei ScrollControls' internal scroll DOM node, registered by CameraRig
  // so DOM components outside the Canvas (e.g. the skip link) can drive it.
  scrollEl: null,
  setScrollEl: (el) => set({ scrollEl: el }),

  reducedMotion: false,
  webglSupported: true,
  setEnv: (env) => set(env),

  robotPhase: "pending", // pending | assembling | waving | idle | following | stationed
  setRobotPhase: (phase) => set({ robotPhase: phase }),

  selectedTrack: null,
  setSelectedTrack: (t) => set({ selectedTrack: t }),

  formStep: 1,
  setFormStep: (s) => set({ formStep: s }),
  formData: { name: "", email: "", college: "", team: "" },
  setFormField: (key, value) =>
    set((state) => ({ formData: { ...state.formData, [key]: value } })),
  formSubmitted: false,
  setFormSubmitted: (v) => set({ formSubmitted: v }),

  // world-space point under the pointer, projected onto the grid floor
  pointerWorld: { x: 9999, z: 9999 },
  setPointerWorld: (x, z) => set({ pointerWorld: { x, z } }),

  // last grid-floor click, consumed by GridFloor's shader for the ripple
  gridClickRipple: null,
  spawnGridRipple: (x, z) => set({ gridClickRipple: { x, z, t0: performance.now() } }),

  // Scene 10: set once on submit. Every scene component that wants to join
  // the "world lights up" wave reads this and computes its own delay from
  // (distance from the pulse origin) / waveSpeed — see utils/revealPulse.js
  revealPulseAt: null,
  triggerRevealPulse: () => set({ revealPulseAt: performance.now() })
}));
