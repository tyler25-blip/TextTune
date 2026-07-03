// The mind-map layer data model — trimmed to the hierarchy (tree) case, which
// is all the paper scenario needs. Wizard-of-Oz: authored by hand in
// src/data/mindmap.json.

export interface MindNode {
  id: string;
  title: string; // short label
  blurb?: string; // one plain-language line, shown in the detail panel
  meta?: string; // e.g. "§3.2"
  func?: string; // functional tag, e.g. "Theme" / "Deployment"
  chips?: string[]; // domain / system tags
  collapsed?: boolean; // authored initial state; deeper levels start collapsed
  children?: MindNode[];
}

export interface MindMap {
  scenario?: string;
  layout?: "tree";
  title: string;
  subtitle?: string;
  axisHint?: string;
  root?: MindNode;
}
