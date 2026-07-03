import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { InlineNote, Version } from "../lib/types";

// category → colour for the anchor underline + gloss, muted to sit on the
// neumorphic cool base.
const CAT_COLOR: Record<string, string> = {
  vocab: "#2C3B4D",
  "concept-density": "#A35139",
  background: "#6B7A8C",
  numbers: "#C48A30",
  "argument-role": "#7A4A38",
};

// Render a paragraph with inline glosses: each anchor gets a coloured underline
// and a small italic gloss next to it.
function renderRich(text: string, notes?: InlineNote[]): ReactNode {
  if (!notes || notes.length === 0) return text;
  const marks = notes
    .map((n) => ({ n, i: text.indexOf(n.anchor) }))
    .filter((m) => m.i >= 0)
    .sort((a, b) => a.i - b.i);
  if (marks.length === 0) return text;

  const out: ReactNode[] = [];
  let cur = 0;
  let key = 0;
  for (const m of marks) {
    if (m.i < cur) continue; // skip overlaps
    if (m.i > cur) out.push(<span key={key++}>{text.slice(cur, m.i)}</span>);
    const col = CAT_COLOR[m.n.category ?? ""] ?? "var(--accent)";
    out.push(
      <span
        key={key++}
        style={{ textDecoration: "underline", textDecorationColor: col, textUnderlineOffset: "2px" }}
      >
        {m.n.anchor}
      </span>
    );
    out.push(
      <span
        key={key++}
        style={{
          fontFamily: "var(--font-sans)",
          fontStyle: "italic",
          fontSize: "0.68em",
          color: col,
          margin: "0 1px 0 4px",
        }}
      >
        — {m.n.gloss}
      </span>
    );
    cur = m.i + m.n.anchor.length;
  }
  if (cur < text.length) out.push(<span key={key++}>{text.slice(cur)}</span>);
  return out;
}

export interface ArticleHandle {
  jumpTo: (sourceId: string) => void;
}

interface Props {
  version: Version;
  dir: number; // +1 zooming in (more detail), -1 zooming out
  anchorSource: string | null; // section to keep in view when the level changes
  onActiveSource: (id: string | null) => void;
}

const silk = [0.22, 1, 0.36, 1] as const;
const READ_LINE = 150; // px below the scroll top that defines "what you're reading"
const BASE = import.meta.env.BASE_URL;

function figSrc(src?: string) {
  if (!src) return src;
  return (BASE.endsWith("/") ? BASE : BASE + "/") + src.replace(/^\//, "");
}

const ArticleView = forwardRef<ArticleHandle, Props>(function ArticleView(
  { version, dir, anchorSource, onActiveSource },
  ref
) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const raf = useRef<number | undefined>(undefined);
  const serif = version.voice === "original";

  useImperativeHandle(ref, () => ({
    jumpTo(sourceId: string) {
      const el = scrollRef.current;
      if (!el) return;
      const target = el.querySelector<HTMLElement>(`[data-src="${sourceId}"]`);
      if (target) el.scrollTo({ top: Math.max(0, target.offsetTop - 110), behavior: "smooth" });
    },
  }));

  // Scroll → which original section is currently at the reading line.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      if (raf.current) return;
      raf.current = requestAnimationFrame(() => {
        raf.current = undefined;
        const line = el.getBoundingClientRect().top + READ_LINE;
        const blocks = el.querySelectorAll<HTMLElement>("[data-src]");
        let best: string | null = null;
        for (const b of blocks) {
          if (b.getBoundingClientRect().top <= line) best = b.dataset.src ?? best;
          else break;
        }
        onActiveSource(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [version, onActiveSource]);

  // On level change, keep the reader at the same original section.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !anchorSource) return;
    const target = el.querySelector<HTMLElement>(`[data-src="${anchorSource}"]`);
    if (target) el.scrollTop = Math.max(0, target.offsetTop - 110);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version.level]);

  return (
    <div
      ref={scrollRef}
      style={{ position: "relative", height: "100vh", overflowY: "auto", overflowX: "hidden" }}
    >
      <motion.div
        key={version.level}
        initial={{ opacity: 0, scale: dir >= 0 ? 0.975 : 1.025 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.34, ease: silk }}
        style={{ maxWidth: "var(--measure-read)", margin: "0 auto", padding: "120px 24px 50vh" }}
      >
        {version.blocks.map((b, i) => {
          if (b.kind === "h2") {
            return (
              <h2
                key={i}
                data-src={b.source}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "var(--text-h2)",
                  fontWeight: "var(--weight-semibold)",
                  lineHeight: "var(--leading-snug)",
                  margin: "40px 0 14px",
                  color: "var(--text)",
                }}
              >
                {b.text}
              </h2>
            );
          }
          if (b.kind === "figure") {
            return (
              <figure
                key={i}
                data-src={b.source}
                className="neu-raised"
                style={{ margin: "28px 0", padding: 12 }}
              >
                <img
                  src={figSrc(b.src)}
                  alt={b.text}
                  loading="lazy"
                  style={{ width: "100%", display: "block", borderRadius: "var(--radius-sm)" }}
                />
                <figcaption style={{ marginTop: 10, padding: "0 4px" }}>
                  <span className="eyebrow" style={{ color: "var(--accent)", fontSize: 10.5 }}>
                    Figure {b.figNo}
                  </span>
                  <span
                    style={{
                      display: "block",
                      marginTop: 3,
                      fontFamily: "var(--font-sans)",
                      fontSize: "var(--text-annotation)",
                      color: "var(--text-muted)",
                      lineHeight: "var(--leading-normal)",
                    }}
                  >
                    {b.text}
                  </span>
                </figcaption>
              </figure>
            );
          }
          return (
            <p
              key={i}
              data-src={b.source}
              style={{
                fontFamily: serif ? "var(--font-serif)" : "var(--font-sans)",
                fontSize: "var(--text-read)",
                lineHeight: "var(--leading-relaxed)",
                margin: "0 0 16px",
                color: "var(--text)",
              }}
            >
              {renderRich(b.text, b.notes)}
            </p>
          );
        })}
      </motion.div>
    </div>
  );
});

export default ArticleView;
