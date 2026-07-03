// Per-branch colours. Each top-level branch gets one hue; its descendants share
// it (as faint tints). Muted, desaturated cool-leaning tones chosen to sit
// calmly on the neumorphic base, so the map can encode "which branch is this"
// at a glance without shouting.

export const BRANCH_COLORS = [
  "#5B7DB1", // blue (primary accent)
  "#5E9B8F", // teal
  "#8B7BB8", // violet (augment accent)
  "#A56B7E", // mauve
  "#7E96B8", // slate blue
  "#7C9A6E", // sage
  "#B08A5B", // sand
  "#6E7FA8", // indigo-grey
];

export function branchColor(index: number): string {
  return BRANCH_COLORS[index % BRANCH_COLORS.length];
}
