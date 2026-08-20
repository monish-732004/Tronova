import { useEffect, useRef, useState } from "react";
import { useTronovaStore } from "../state/useTronovaStore";

const LINES = ["ACCESS GRANTED.", "Welcome to TRONOVA.", "The Grid has been waiting for you."];
const CHAR_MS = 40;
const PAUSE_MS = 220;
const LINE_DURATIONS = LINES.map((l) => l.length * CHAR_MS + PAUSE_MS);
const TOTAL_MS = LINE_DURATIONS.reduce((a, b) => a + b, 0);

// Derived from elapsed wall-clock time rather than an incrementing tick
// counter, so it self-corrects if a busy main thread delays timer callbacks
// (e.g. the heavy reveal-scene render) instead of permanently falling behind.
function typedLinesAt(elapsedMs) {
  let cursor = 0;
  return LINES.map((line, i) => {
    const intoLine = elapsedMs - cursor;
    cursor += LINE_DURATIONS[i];
    if (intoLine <= 0) return "";
    return line.slice(0, Math.min(line.length, Math.floor(intoLine / CHAR_MS)));
  });
}

export default function SuccessOverlay({ robotRef }) {
  const formSubmitted = useTronovaStore((s) => s.formSubmitted);
  const reducedMotion = useTronovaStore((s) => s.reducedMotion);
  const [typedLines, setTypedLines] = useState([]);
  const [done, setDone] = useState(false);
  const saluted = useRef(false);

  useEffect(() => {
    if (!formSubmitted) {
      setTypedLines([]);
      setDone(false);
      saluted.current = false;
      return;
    }

    if (!saluted.current) {
      saluted.current = true;
      const delay = reducedMotion ? 0 : 900;
      setTimeout(() => robotRef.current?.salute(), delay);
    }

    if (reducedMotion) {
      setTypedLines(LINES);
      setDone(true);
      return;
    }

    const startTime = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      setTypedLines(typedLinesAt(elapsed));
      if (elapsed >= TOTAL_MS) {
        clearInterval(interval);
        setDone(true);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [formSubmitted, reducedMotion, robotRef]);

  function handleReturn() {
    const { setFormSubmitted, setFormStep, setFormField, setSelectedTrack, scrollEl } = useTronovaStore.getState();
    setFormSubmitted(false);
    setFormStep(1);
    ["name", "email", "college", "team"].forEach((k) => setFormField(k, ""));
    setSelectedTrack(null);
    if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  if (!formSubmitted) return null;

  return (
    <div className="success-overlay" role="status" aria-live="assertive">
      {!reducedMotion && <div className="success-flash" />}
      <div className="success-content">
        {LINES.map((line, i) => (
          <p key={line} className="success-line">
            {typedLines[i] || ""}
            {done && i === LINES.length - 1 && <span className="success-caret" aria-hidden="true" />}
          </p>
        ))}
        {done && (
          <button type="button" className="reg-btn reg-btn--text success-return" onClick={handleReturn}>
            ← Return to the Grid
          </button>
        )}
      </div>
    </div>
  );
}
