import { AnimatePresence, motion } from "framer-motion";
import type { MindNode } from "./mapTypes";

interface Props {
  node: MindNode | null;
}

// A slim bottom strip showing the selected node's gist — the node's "see more".
export default function DetailPanel({ node }: Props) {
  return (
    <AnimatePresence>
      {node && (
        <motion.div
          key={node.id}
          className="neu-raised"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 16, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: "fixed",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: 24,
            maxWidth: 620,
            width: "calc(100% - 200px)",
            padding: "14px 20px",
            zIndex: 9,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span
              style={{
                fontSize: "var(--text-h3)",
                fontWeight: "var(--weight-semibold)",
                lineHeight: 1.25,
              }}
            >
              {node.title}
            </span>
            {node.meta && (
              <span className="eyebrow" style={{ color: "var(--accent)", flexShrink: 0 }}>
                {node.meta}
              </span>
            )}
          </div>
          {node.blurb && (
            <p
              style={{
                margin: "5px 0 0",
                fontSize: "var(--text-annotation)",
                color: "var(--text-muted)",
                lineHeight: "var(--leading-normal)",
              }}
            >
              {node.blurb}
            </p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
