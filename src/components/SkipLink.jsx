import { useTronovaStore } from "../state/useTronovaStore";

// The 3D canvas itself isn't screen-reader navigable, and the narrative
// scroll is long — this lets keyboard/AT users jump straight to the form
// without stepping through nine scenes of camera choreography first.
export default function SkipLink() {
  function handleActivate(e) {
    e.preventDefault();
    const { scrollEl, reducedMotion } = useTronovaStore.getState();
    if (scrollEl) {
      const target = 0.81 * (scrollEl.scrollHeight - scrollEl.clientHeight);
      scrollEl.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
    }
    requestAnimationFrame(() => {
      document.getElementById("reg-name")?.focus();
    });
  }

  return (
    <a href="#reg-name" className="skip-link" onClick={handleActivate}>
      Skip to registration
    </a>
  );
}
