// Tree layout engine (transplanted from the mindmap prototype, trimmed to the
// two-tier split used by the paper scenario). Root in the middle; sections
// split into a TOP row (first half) and a BOTTOM row (second half), each in
// reading order left→right, so the map is about half as wide as one long row.
// A branch's points sit in a 2-col grid OUTWARD from it.

import type { MindMap, MindNode } from "./mapTypes";
import { branchColor } from "./palette";

export const SIZE = {
  root: { w: 236, h: 84 },
  milestone: { w: 234, h: 100 },
  leaf: { w: 214, h: 92 },
};

const PAD = 110;

export type NodeKind = "root" | "milestone" | "leaf";
export type ToggleSide = "top" | "bottom" | "left" | "right";
export type Curve = "v";

export interface PositionedNode {
  id: string;
  node: MindNode;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  kind: NodeKind;
  color?: string;
  toggleSide: ToggleSide;
  hasChildren: boolean;
  isCollapsed: boolean;
  hiddenCount: number;
}

export interface PositionedEdge {
  id: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  color: string;
  curve: Curve;
}

export interface LayoutResult {
  nodes: PositionedNode[];
  edges: PositionedEdge[];
  width: number;
  height: number;
}

// ---- shared 2-column grid helpers --------------------------------------

const GX = 18;
const GY = 16;

function gridDims(n: number, cw: number, ch: number) {
  const cols = Math.min(2, n);
  const rows = Math.ceil(n / 2);
  return {
    cols,
    rows,
    w: cols * cw + (cols - 1) * GX,
    h: rows * ch + (rows - 1) * GY,
  };
}

function gridCell(i: number, x0: number, y0: number, cw: number, ch: number) {
  const c = i % 2;
  const r = Math.floor(i / 2);
  return { x: x0 + c * (cw + GX), y: y0 + r * (ch + GY) };
}

function visChildren(m: MindNode, collapsed: Set<string>): MindNode[] {
  return collapsed.has(m.id) ? [] : m.children ?? [];
}

// ---- TREE / two-tier split ----------------------------------------------

const TR = { TIER_GAP: 60, CHILD_GAP: 40, COL_GAP: 44 };

interface ColInfo {
  b: MindNode;
  i: number;
  leaves: MindNode[];
  g: { w: number; h: number };
  colW: number;
}

export function computeLayout(
  map: MindMap,
  collapsed: Set<string>
): LayoutResult {
  const root = map.root;
  if (!root) return { nodes: [], edges: [], width: PAD * 2, height: PAD * 2 };
  const branches = root.children ?? [];
  const { root: R, milestone: M, leaf: L } = SIZE;

  const info: ColInfo[] = branches.map((b, i) => {
    const leaves = visChildren(b, collapsed);
    const g = leaves.length ? gridDims(leaves.length, L.w, L.h) : { w: 0, h: 0 };
    return { b, i, leaves, g, colW: Math.max(M.w, g.w) };
  });

  const half = Math.ceil(info.length / 2);
  const topInfo = info.slice(0, half);
  const botInfo = info.slice(half);

  const rowW = (arr: ColInfo[]) =>
    arr.reduce((s, c) => s + c.colW, 0) + Math.max(0, arr.length - 1) * TR.COL_GAP;
  const rowWidth = Math.max(rowW(topInfo), rowW(botInfo));
  const startX = PAD;
  const rootCenterX = startX + rowWidth / 2;

  const topGridH = topInfo.reduce((m, c) => Math.max(m, c.g.h), 0);
  const botGridH = botInfo.reduce((m, c) => Math.max(m, c.g.h), 0);

  const topBranchY = PAD + topGridH + (topGridH > 0 ? TR.CHILD_GAP : 0);
  const rootY = topBranchY + M.h + TR.TIER_GAP;
  const botBranchY = rootY + R.h + TR.TIER_GAP;
  const height = botBranchY + M.h + (botGridH > 0 ? TR.CHILD_GAP + botGridH : 0) + PAD;

  const nodes: PositionedNode[] = [];
  const edges: PositionedEdge[] = [];
  nodes.push(mk(root, rootCenterX - R.w / 2, rootY, R, 0, "root", undefined, "bottom"));

  const placeRow = (arr: ColInfo[], branchY: number, up: boolean) => {
    let cx = startX;
    arr.forEach((c) => {
      const color = branchColor(c.i);
      const colCenterX = cx + c.colW / 2;
      nodes.push(mk(c.b, colCenterX - M.w / 2, branchY, M, 1, "milestone", color, up ? "top" : "bottom", collapsed));
      edges.push(
        up
          ? vEdge(`r-${c.b.id}`, rootCenterX, rootY, colCenterX, branchY + M.h, color)
          : vEdge(`r-${c.b.id}`, rootCenterX, rootY + R.h, colCenterX, branchY, color)
      );
      if (c.leaves.length) {
        const gx0 = colCenterX - c.g.w / 2;
        const gy0 = up ? branchY - TR.CHILD_GAP - c.g.h : branchY + M.h + TR.CHILD_GAP;
        c.leaves.forEach((lf, j) => {
          const cell = gridCell(j, gx0, gy0, L.w, L.h);
          nodes.push(mk(lf, cell.x, cell.y, L, 2, "leaf", color, up ? "top" : "bottom"));
          edges.push(
            up
              ? vEdge(`b-${c.b.id}-${j}`, colCenterX, branchY, cell.x + L.w / 2, cell.y + L.h, color)
              : vEdge(`b-${c.b.id}-${j}`, colCenterX, branchY + M.h, cell.x + L.w / 2, cell.y, color)
          );
        });
      }
      cx += c.colW + TR.COL_GAP;
    });
  };

  placeRow(topInfo, topBranchY, true);
  placeRow(botInfo, botBranchY, false);

  return { nodes, edges, width: startX + rowWidth + PAD, height };
}

// ---- small builders -----------------------------------------------------

function mk(
  node: MindNode,
  x: number,
  y: number,
  size: { w: number; h: number },
  depth: number,
  kind: NodeKind,
  color: string | undefined,
  toggleSide: ToggleSide,
  collapsed?: Set<string>
): PositionedNode {
  const childCount = node.children?.length ?? 0;
  const isColl = !!collapsed && collapsed.has(node.id) && childCount > 0;
  return {
    id: node.id,
    node,
    x,
    y,
    w: size.w,
    h: size.h,
    depth,
    kind,
    color,
    toggleSide,
    hasChildren: childCount > 0,
    isCollapsed: isColl,
    hiddenCount: isColl ? childCount : 0,
  };
}

function vEdge(id: string, sx: number, sy: number, tx: number, ty: number, color: string): PositionedEdge {
  return { id, sx, sy, tx, ty, color, curve: "v" };
}
