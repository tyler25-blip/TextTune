import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { MindMap, MindNode } from "./mapTypes";
import MindMapCanvas from "./MindMapCanvas";
import DetailPanel from "./DetailPanel";
import mapData from "../../data/mindmap.json";

const map = mapData as MindMap;

function walk(node: MindNode, fn: (n: MindNode) => void) {
  fn(node);
  node.children?.forEach((c) => walk(c, fn));
}

function initialCollapsed(root?: MindNode): Set<string> {
  const s = new Set<string>();
  if (root) walk(root, (n) => n.collapsed && s.add(n.id));
  return s;
}

function lookupNode(id: string): MindNode | null {
  let found: MindNode | null = null;
  if (map.root) walk(map.root, (n) => n.id === id && (found = n));
  return found;
}

const silk = [0.22, 1, 0.36, 1] as const;

// The bottom-most zoom "level": the whole paper as an argument tree. Entered by
// zooming out below 5%; zooming in returns to the 5% article.
export default function MindMapView() {
  const [collapsed, setCollapsed] = useState<Set<string>>(() =>
    initialCollapsed(map.root)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Esc clears the selection.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectedNode = useMemo(
    () => (selectedId ? lookupNode(selectedId) : null),
    [selectedId]
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.4, ease: silk }}
      style={{ position: "absolute", inset: 0, background: "var(--bg)" }}
    >
      <MindMapCanvas
        map={map}
        collapsed={collapsed}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onToggle={toggle}
        onClear={() => setSelectedId(null)}
      />

      <AnimatePresence>
        {!selectedNode && (
          <motion.div
            className="neu-inset"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              position: "fixed",
              left: "50%",
              transform: "translateX(-50%)",
              bottom: 24,
              padding: "8px 16px",
              fontSize: "var(--text-caption)",
              color: "var(--text-muted)",
              zIndex: 8,
            }}
          >
            Click a node for its gist · pinch / Ctrl+scroll in to read →
          </motion.div>
        )}
      </AnimatePresence>

      <DetailPanel node={selectedNode} />
    </motion.div>
  );
}
