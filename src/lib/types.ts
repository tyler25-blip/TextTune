// The continuous-zoom reader data model.
// One document holds many full-article "versions", one per depth level. The
// reader zooms the WHOLE article between levels (not per-paragraph). Every block
// carries a `source` (an original section id) so the reader can always be
// located back in the original text, at any level. Wizard-of-Oz JSON now,
// swappable for an API behind content.ts.

export interface SpineNode {
  id: string; // matches Block.source
  label: string; // section title shown on the locator rail, e.g. "Comprehension"
  role: string; // eyebrow above the title: "Intro" | "Systems" | "Conclusion" …
}

export type BlockKind = "h2" | "p" | "figure";

// An inline annotation: the anchor word gets a coloured underline and a small
// gloss is shown right next to it (interlinear), instead of a separate block.
export interface InlineNote {
  anchor: string; // substring of the block's text to mark
  gloss: string; // short note shown next to the anchor
  category?: string; // colours the underline + gloss (vocab/concept-density/…)
}

export interface Block {
  kind: BlockKind;
  text: string; // for figure blocks: the caption
  src?: string; // figure only: image url, e.g. "figures/fig1.png" (base-relative)
  figNo?: number; // figure only: 1–7, drives the "Figure N" eyebrow
  source?: string; // SpineNode.id this block maps to in the original
  notes?: InlineNote[]; // inline glosses on a paragraph (augmented levels)
}

export type Voice = "rewrite" | "original";

export interface Version {
  level: number;
  voice: Voice; // rewrite → sans, original → serif
  blocks: Block[];
}

export interface LeveledDoc {
  meta: { title: string; subtitle?: string; source?: string };
  levels: number[]; // the full ladder shown on the level rail
  spine: SpineNode[]; // ordered original sections → the locator rail scale
  versions: Record<string, Version>; // authored versions, keyed by level string
}
