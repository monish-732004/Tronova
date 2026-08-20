// Shared helper for Scene 10's "wave of light" — every scene component
// that wants to join it calls this each frame with its own world Z and
// gets back a 0-1 boost that travels outward from the console (pulse
// origin) over time, independent of that component's own animation.
const WAVE_SPEED = 90; // world units per second
const PULSE_ORIGIN_Z = -218; // Scene 9's console
const RISE = 0.35;
const FALL = 0.9;

export function computeRevealBoost(worldZ, revealPulseAt) {
  if (!revealPulseAt) return 0;
  const elapsed = (performance.now() - revealPulseAt) / 1000;
  const distance = Math.abs(worldZ - PULSE_ORIGIN_Z);
  const arrival = distance / WAVE_SPEED;
  const local = elapsed - arrival;
  if (local < 0 || local > RISE + FALL) return 0;
  if (local < RISE) return local / RISE;
  return 1 - (local - RISE) / FALL;
}
