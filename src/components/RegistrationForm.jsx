import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTronovaStore } from "../state/useTronovaStore";
import { TRACKS } from "./scenes/Scene5Tracks";

const STEP_LABELS = ["Identity", "Assignment", "Access"];

export default function RegistrationForm({ variant = "canvas", alwaysVisible = false }) {
  const scrollProgress = useTronovaStore((s) => s.scrollProgress);
  const formData = useTronovaStore((s) => s.formData);
  const setFormField = useTronovaStore((s) => s.setFormField);
  const formStep = useTronovaStore((s) => s.formStep);
  const setFormStep = useTronovaStore((s) => s.setFormStep);
  const selectedTrack = useTronovaStore((s) => s.selectedTrack);
  const setSelectedTrack = useTronovaStore((s) => s.setSelectedTrack);
  const formSubmitted = useTronovaStore((s) => s.formSubmitted);
  const setFormSubmitted = useTronovaStore((s) => s.setFormSubmitted);
  const triggerRevealPulse = useTronovaStore((s) => s.triggerRevealPulse);

  const [touched, setTouched] = useState({});

  if (formSubmitted) return null;
  const visible = alwaysVisible || scrollProgress >= 0.79;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const step1Valid = formData.name.trim() && emailValid && formData.college.trim();
  const step2Valid = formData.team.trim() && !!selectedTrack;

  function markTouched(keys) {
    setTouched((t) => ({ ...t, ...Object.fromEntries(keys.map((k) => [k, true])) }));
  }

  function next() {
    if (formStep === 1) {
      markTouched(["name", "email", "college"]);
      if (!step1Valid) return;
    }
    if (formStep === 2) {
      markTouched(["team"]);
      if (!step2Valid) return;
    }
    setFormStep(Math.min(3, formStep + 1));
  }

  function submit(e) {
    e.preventDefault();
    if (!step1Valid || !step2Valid) return;
    // NOTE: wire your real backend / Devfolio submission here, e.g.
    // fetch('/api/register', { method: 'POST', body: JSON.stringify({...formData, track: selectedTrack }) })
    setFormSubmitted(true);
    triggerRevealPulse();
  }

  return (
    <form
      className={`reg-form reg-form--${variant} ${visible ? "is-visible" : ""}`}
      onSubmit={submit}
      noValidate
      aria-hidden={!visible}
    >
      <p className="reg-eyebrow">// Request Access</p>
      <div className="reg-progress" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={formStep}>
        {STEP_LABELS.map((label, i) => (
          <div key={label} className={`reg-seg ${i + 1 < formStep ? "is-done" : ""} ${i + 1 === formStep ? "is-active" : ""}`}>
            <span>
              0{i + 1} · {label}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {formStep === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
            <Field
              id="reg-name"
              label="Full Name"
              value={formData.name}
              onChange={(v) => setFormField("name", v)}
              onBlur={() => markTouched(["name"])}
              invalid={touched.name && !formData.name.trim()}
            />
            <Field
              id="reg-email"
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(v) => setFormField("email", v)}
              onBlur={() => markTouched(["email"])}
              invalid={touched.email && !emailValid}
            />
            <Field
              id="reg-college"
              label="College / University"
              value={formData.college}
              onChange={(v) => setFormField("college", v)}
              onBlur={() => markTouched(["college"])}
              invalid={touched.college && !formData.college.trim()}
            />
            <div className="reg-nav">
              <span />
              <button type="button" className="reg-btn reg-btn--primary" onClick={next}>
                Next Level →
              </button>
            </div>
          </motion.div>
        )}

        {formStep === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
            <Field
              id="reg-team"
              label="Team Name"
              value={formData.team}
              onChange={(v) => setFormField("team", v)}
              onBlur={() => markTouched(["team"])}
              invalid={touched.team && !formData.team.trim()}
            />
            <p className="reg-field-label">Select Your Track</p>
            <div className="reg-track-pills" role="radiogroup" aria-label="Select your track">
              {TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedTrack?.id === track.id}
                  className={`reg-pill ${selectedTrack?.id === track.id ? "is-selected" : ""}`}
                  onClick={() => setSelectedTrack(track)}
                >
                  {track.name}
                </button>
              ))}
            </div>
            <div className="reg-nav">
              <button type="button" className="reg-btn reg-btn--text" onClick={() => setFormStep(1)}>
                ← Back
              </button>
              <button type="button" className="reg-btn reg-btn--primary" onClick={next}>
                Next Level →
              </button>
            </div>
          </motion.div>
        )}

        {formStep === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
            <div className="reg-summary">
              <SummaryRow label="Name" value={formData.name} />
              <SummaryRow label="Email" value={formData.email} />
              <SummaryRow label="College" value={formData.college} />
              <SummaryRow label="Team" value={formData.team} />
              <SummaryRow label="Track" value={selectedTrack ? selectedTrack.name : "—"} />
            </div>
            <div className="reg-nav">
              <button type="button" className="reg-btn reg-btn--text" onClick={() => setFormStep(2)}>
                ← Back
              </button>
              <button type="submit" className="reg-btn reg-btn--primary reg-btn--large">
                Confirm &amp; Enter
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

function Field({ id, label, value, onChange, onBlur, invalid, type = "text" }) {
  return (
    <div className="reg-field">
      <input
        id={id}
        type={type}
        value={value}
        placeholder=" "
        required
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={invalid ? "is-invalid" : ""}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="reg-summary-row">
      <span>{label}</span>
      <span>{value || "—"}</span>
    </div>
  );
}
