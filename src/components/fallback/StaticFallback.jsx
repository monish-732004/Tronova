import { useTronovaStore } from "../../state/useTronovaStore";
import RegistrationForm from "../RegistrationForm";

// WebGL-unavailable fallback: same visual language, same copy, and a fully
// functional registration form — just without the 3D scene.
export default function StaticFallback() {
  const formSubmitted = useTronovaStore((s) => s.formSubmitted);

  return (
    <div className="static-fallback">
      <div className="static-fallback__grid" aria-hidden="true" />
      <h1 className="static-fallback__title">TRONOVA</h1>
      <p className="static-fallback__tagline">Enter the Grid. Build the Future.</p>
      <p className="static-fallback__note">
        Your browser can't render TRONOVA's 3D experience, but registration works exactly the same either way.
      </p>

      {formSubmitted ? (
        <div className="static-fallback__success">
          <p>ACCESS GRANTED.</p>
          <p>Welcome to TRONOVA. The Grid has been waiting for you.</p>
        </div>
      ) : (
        <RegistrationForm variant="fallback" alwaysVisible />
      )}
    </div>
  );
}
