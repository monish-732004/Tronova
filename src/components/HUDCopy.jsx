import { AnimatePresence, motion } from "framer-motion";
import { useTronovaStore } from "../state/useTronovaStore";

// Narrative copy lines, keyed to the same 0-1 scroll journey the
// CameraRig keyframes use. Scenes 4-10 will extend this list.
const LINES = [
  { id: "s1-1", range: [0.0, 0.035], text: "In the space between silence and signal...", variant: "line" },
  { id: "s1-2", range: [0.045, 0.085], text: "...something is about to boot up.", variant: "line" },
  { id: "s2-1", range: [0.085, 0.135], text: "The Grid remembers every builder who ever entered it.", variant: "line" },
  { id: "s2-2", range: [0.14, 0.19], text: "Tonight, it's your turn.", variant: "line" },
  { id: "s3-tag", range: [0.21, 0.29], text: "Enter the Grid. Build the Future.", variant: "tagline" },

  { id: "s4-1", range: [0.29, 0.315], text: "Every year, for twenty-four hours, the Grid opens its gates.", variant: "line" },
  { id: "s4-2", range: [0.318, 0.335], text: "Not to spectators. To builders.", variant: "line" },
  {
    id: "s4-3",
    range: [0.338, 0.36],
    text: "TRONOVA is a national hackathon exploring how humans and machines meet — where interface becomes instinct, and code becomes something you can almost touch.",
    variant: "line"
  },
  {
    id: "s4-4",
    range: [0.363, 0.378],
    text: "You won't just write software here. You'll shape how a person and a machine understand each other.",
    variant: "line"
  },

  { id: "s5-1", range: [0.385, 0.43], text: "Every program in the Grid serves a purpose. Choose the one that calls to you.", variant: "line" },
  {
    id: "s6-1",
    range: [0.505, 0.545],
    text: "Outside, twenty-four hours pass one at a time. Inside the Grid, you can see the whole cycle at once.",
    variant: "line"
  },
  { id: "s7-1", range: [0.625, 0.665], text: "The Grid does not reward participation. It rewards what you build.", variant: "line" },
  {
    id: "s8-1",
    range: [0.725, 0.765],
    text: "No builder enters the Grid unsupported. These are the Allies who made TRONOVA possible.",
    variant: "line"
  },
  { id: "s9-1", range: [0.805, 0.835], text: "You've seen the Grid. Now become part of it.", variant: "line" }
];

export default function HUDCopy() {
  const scrollProgress = useTronovaStore((s) => s.scrollProgress);

  return (
    <div className="hud-copy-layer" aria-live="polite">
      <AnimatePresence>
        {LINES.filter((l) => scrollProgress >= l.range[0] && scrollProgress <= l.range[1]).map((line) => (
          <motion.p
            key={line.id}
            className={`hud-line hud-line--${line.variant}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {line.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
