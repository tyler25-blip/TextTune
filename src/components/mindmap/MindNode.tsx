import { motion } from "framer-motion";
import type { PositionedNode } from "./layout";

const silk = [0.22, 1, 0.36, 1] as const;

interface Props {
  pn: PositionedNode;
  selected: boolean;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
}

// Neumorphic-lite cards: soft-raised surfaces rather than bordered boxes. The
// branch hue is carried by a colour dot, the func chip, and the meta label —
// not by a heavy outline.
export default function MindNode({ pn, selected, onSelect, onToggle }: Props) {
  const { node, kind, color } = pn;
  const isRoot = kind === "root";
  const c = color ?? "var(--accent)";

  const bg = isRoot ? "var(--accent)" : "var(--surface)";
  const fg = isRoot ? "var(--on-accent)" : "var(--text)";
  const shadow = isRoot
    ? "var(--neu-out)"
    : selected
      ? `var(--neu-out-sm), 0 0 0 2px ${c}`
      : "var(--neu-out-sm)";

  const titleSize = isRoot
    ? "var(--text-h3)"
    : kind === "leaf"
      ? "var(--text-caption)"
      : "var(--text-annotation)";

  const toggleEdge: React.CSSProperties =
    pn.toggleSide === "top"
      ? { top: -11, left: "50%", transform: "translateX(-50%)" }
      : pn.toggleSide === "bottom"
        ? { bottom: -11, left: "50%", transform: "translateX(-50%)" }
        : pn.toggleSide === "left"
          ? { left: -11, top: "50%", transform: "translateY(-50%)" }
          : { right: -11, top: "50%", transform: "translateY(-50%)" };

  return (
    <motion.div
      id={`mm-node-${node.id}`}
      initial={{ opacity: 0, scale: 0.92, left: pn.x, top: pn.y }}
      animate={{ opacity: 1, scale: 1, left: pn.x, top: pn.y }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.32, ease: silk }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
      style={{
        position: "absolute",
        left: pn.x,
        top: pn.y,
        width: pn.w,
        height: pn.h,
        padding: "11px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 5,
        background: bg,
        color: fg,
        borderRadius: "var(--radius-lg)",
        boxShadow: shadow,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        {!isRoot && (
          <span
            style={{
              flexShrink: 0,
              width: 8,
              height: 8,
              borderRadius: "var(--radius-full)",
              background: c,
              alignSelf: "center",
            }}
          />
        )}
        <span
          style={{
            fontSize: titleSize,
            fontWeight: "var(--weight-semibold)",
            lineHeight: 1.22,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {node.title}
        </span>
        {node.meta && (
          <span
            className="eyebrow"
            style={{
              marginLeft: "auto",
              flexShrink: 0,
              fontSize: 10.5,
              color: isRoot ? "rgba(255,255,255,0.82)" : c,
            }}
          >
            {node.meta}
          </span>
        )}
      </div>

      {(node.func || (node.chips && node.chips.length > 0)) && (
        <div
          style={{
            display: "flex",
            gap: 5,
            flexWrap: "nowrap",
            overflow: "hidden",
            alignItems: "center",
          }}
        >
          {node.func && (
            <span
              style={{
                flexShrink: 0,
                fontSize: 10.5,
                lineHeight: 1.5,
                fontWeight: "var(--weight-semibold)",
                padding: "1px 8px",
                borderRadius: "var(--radius-full)",
                background: isRoot ? "rgba(255,255,255,0.18)" : `color-mix(in srgb, ${c} 16%, var(--surface))`,
                color: isRoot ? "rgba(255,255,255,0.92)" : `color-mix(in srgb, ${c} 78%, black)`,
                whiteSpace: "nowrap",
              }}
            >
              {node.func}
            </span>
          )}
          {node.chips?.slice(0, node.func ? 2 : 4).map((chip) => (
            <span
              key={chip}
              style={{
                flexShrink: 0,
                fontSize: 10.5,
                lineHeight: 1.5,
                padding: "1px 8px",
                borderRadius: "var(--radius-full)",
                background: isRoot ? "rgba(255,255,255,0.16)" : "var(--surface-sunken)",
                color: isRoot ? "rgba(255,255,255,0.9)" : "var(--text-muted)",
                whiteSpace: "nowrap",
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      )}

      {!isRoot && pn.hasChildren && (
        <button
          aria-label={pn.isCollapsed ? "Expand" : "Collapse"}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(node.id);
          }}
          className="neu-btn"
          style={{
            position: "absolute",
            ...toggleEdge,
            width: 22,
            height: 22,
            borderRadius: "var(--radius-full)",
            color: c,
            fontSize: 11,
            fontWeight: 600,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 0,
            zIndex: 2,
          }}
        >
          {pn.isCollapsed ? pn.hiddenCount : "–"}
        </button>
      )}
    </motion.div>
  );
}
