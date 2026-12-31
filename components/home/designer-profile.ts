// Compare each personal best against its own game, never against another game's points.
const modes = {
  "hue-hunt": { label: "Hue Hunt", max: 900, family: "colour", title: "Colour Wizard", line: "You spot the shade that slipped through.", art: "flower", paper: "#ffb9cd", ink: "#e84423" },
  "gradient-shuffle": { label: "Gradient Shuffle", max: Infinity, family: "colour", title: "Blend Master", line: "You know which colours belong together.", art: "rainbow", paper: "#fed58d", ink: "#fa6343" },
  "pixel-perfect": { label: "Pixel Perfect", max: 2200, family: "detail", title: "Pixel Detective", line: "A two-pixel shift? You saw that.", art: "star", paper: "#bce0fe", ink: "#ffba29" },
  "snap-to-perfect": { label: "Snap to Perfect", max: 1000, family: "detail", title: "Grid Whisperer", line: "You feel the click before things line up.", art: "cross", paper: "#c3edc9", ink: "#9486ff" },
  "perfect-rotation": { label: "Classic Rotation", max: 1000, family: "rotation", title: "Human Protractor", line: "You see angles where others see shapes.", art: "dial", paper: "#d7c6ff", ink: "#ffb635" },
  "memory-rotation": { label: "Memory Rotation", max: 1000, family: "rotation", title: "Visual Archivist", line: "A quick glance and the angle sticks.", art: "cloud", paper: "#ffc5a0", ink: "#bfabff" },
  "moving-target": { label: "Moving Target", max: 1000, family: "rotation", title: "Motion Maestro", line: "You catch the moment everything aligns.", art: "target", paper: "#b3eddc", ink: "#fe6650" },
  blitz: { label: "Blitz", max: Infinity, family: "rotation", title: "Speedster", line: "You make every last second count.", art: "bolt", paper: "#ffdf82", ink: "#ff7345" },
} as const;

export type GameId = keyof typeof modes;
export type Scores = Partial<Record<GameId, number>>;
const ids = Object.keys(modes) as GameId[];

export function bestKey(id: GameId) {
  return id === "gradient-shuffle" ? "gradient-shuffle.fewest-moves" : id + ".best-score";
}

export function mergeBest(scores: Scores, id: GameId, value: number) {
  const swaps = id === "gradient-shuffle";
  if (!Number.isSafeInteger(value) || value < (swaps ? 12 : 0) || value > modes[id].max) return;
  const previous = scores[id];
  if (previous === undefined || (swaps ? value < previous : value > previous)) scores[id] = value;
}

export function designerProfile(scores: Scores) {
  const results = ids.flatMap(id => {
    const value = scores[id];
    if (value === undefined) return [];
    const game = modes[id];
    // Twelve swaps is optimal. Blitz is unbounded, so 2,000 points is our benchmark.
    const strength = id === "gradient-shuffle" ? 12 / value :
      id === "blitz" ? Math.min(1, value / 2000) : value / game.max;
    return [{ id, ...game, strength, value, unit: id === "gradient-shuffle" ? "moves" : "pts" }];
  }).sort((a, b) => b.strength - a.strength);
  const lead = results[0];
  if (!lead) return null;

  const balanced = new Set(results.filter(r => r.strength >= .9).map(r => r.family)).size === 3;
  const explorer = lead.strength < .35;
  const type = balanced
    ? { title: "Perfectionist", line: "Colour, detail and angles. You see it all.", art: "sun", paper: "#fdd5c2", ink: "#ffb937" }
    : explorer
    ? { title: "Creative Explorer", line: "You play to see what happens next.", art: "flower", paper: "#bde7fb", ink: "#e998cd" }
    : lead;
  const proof = lead.value + " " + lead.unit + " in " + lead.label;
  const reason = balanced ? "You reached 90% of the benchmark in colour, detail and rotation." :
    explorer ? "Your first specialty is still taking shape. Your strongest result so far is " + proof + "." :
    "Your standout result is " + proof + ".";
  return { ...type, results, reason };
}

export type Profile = NonNullable<ReturnType<typeof designerProfile>>;

// Preserve completed runs in this tab even if browser storage is unavailable.
const session: Scores = {};
export function recordResult(id: GameId, value: number) {
  mergeBest(session, id, value);
  // The games only save improvements. Keep a completed zero distinct from an unplayed mode.
  if (value === 0) {
    try {
      if (localStorage.getItem(bestKey(id)) === null) localStorage.setItem(bestKey(id), "0");
    } catch { /* Session only. */ }
  }
  window.dispatchEvent(new Event("designer-result"));
}

export function readScores() {
  const scores = { ...session };
  try {
    for (const id of ids) {
      const raw = localStorage.getItem(bestKey(id));
      if (raw !== null && /^\d+$/.test(raw)) mergeBest(scores, id, Number(raw));
    }
  } catch { /* Session scores are still available. */ }
  return JSON.stringify(scores);
}

export function subscribeToScores(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("designer-result", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("designer-result", update);
  };
}
