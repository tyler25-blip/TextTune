// The seam. Today: static WoZ JSON for one document. Later: an API returning
// the same shape. Not every ladder stop is authored; resolveVersion snaps a
// level to the authored version at-or-below it, so all stops are navigable.

import type { LeveledDoc, Version } from "./types";

export function authoredLevels(doc: LeveledDoc): number[] {
  return Object.keys(doc.versions)
    .map(Number)
    .sort((a, b) => a - b);
}

export function resolveVersion(doc: LeveledDoc, level: number): Version {
  const authored = authoredLevels(doc);
  let chosen = authored[0];
  for (const a of authored) if (a <= level) chosen = a;
  return doc.versions[String(chosen)];
}
