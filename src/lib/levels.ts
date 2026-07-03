// The depth ladder. Concept: Map → 5% → 50% → 100% → 150%.
// 5→100 is the SIMPLIFICATION axis (kindergarten → verbatim original).
// 100→150 is the AUGMENTATION axis (original + a growing inline-gloss layer).
// The Map is a separate mode entered by zooming out below 5% (see App.tsx), not
// a ladder entry — so all index math here stays purely numeric.
export const LEVELS = [5, 15, 25, 35, 50, 65, 75, 90, 100, 115, 125, 135, 145, 150];

// Authored levels; intermediate stops snap DOWN to the nearest of these via
// resolveVersion, so every tick is navigable and lands ≤1 authored step away.
export const AUTHORED = [5, 25, 50, 75, 100, 115, 135, 150];

// Where the two axes meet. Below this = simplification, above = augmentation.
export const SIMPLIFY_MAX = 100;

// Anchor stops get a short description shown on the level rail.
export const ANCHORS: Record<number, string> = {
  5: "Simplest language",
  50: "Plain summary",
  100: "Original text",
  150: "Original + explanations",
};

export const clampIndex = (i: number) =>
  Math.max(0, Math.min(LEVELS.length - 1, i));

// Index of the ladder stop nearest a given percentage.
export function nearestIndex(level: number): number {
  let best = 0;
  let bestDist = Infinity;
  LEVELS.forEach((l, i) => {
    const d = Math.abs(l - level);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}
