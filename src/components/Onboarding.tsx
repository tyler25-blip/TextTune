import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

interface Props {
  onComplete: () => void;
}

const STEPS = [
  "Parsing PDF",
  "Extracting document structure",
  "Writing reading levels",
  "Mapping the argument",
];

const silk = [0.22, 1, 0.36, 1] as const;

// Fake upload → staged loading → hand off into the reader at 5%. No file is
// actually read; any drop/click accepts.
export default function Onboarding({ onComplete }: Props) {
  const [phase, setPhase] = useState<"drop" | "loading">("drop");
  const [step, setStep] = useState(0);
  const [dragging, setDragging] = useState(false);

  const accept = () => setPhase("loading");

  useEffect(() => {
    if (phase !== "loading") return;
    if (step >= STEPS.length) {
      const t = setTimeout(onComplete, 650);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 500 : 820);
    return () => clearTimeout(t);
  }, [phase, step, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: silk }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <motion.div
        className="neu-raised"
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: silk }}
        style={{ width: 460, maxWidth: "90vw", padding: 30, borderRadius: "var(--radius-xl)" }}
      >
        <div className="eyebrow" style={{ color: "var(--accent)", fontSize: 10.5, textAlign: "center" }}>
          Semantic Zoom Reader
        </div>
        <h1
          style={{
            margin: "6px 0 20px",
            textAlign: "center",
            fontSize: "var(--text-h2)",
            fontWeight: "var(--weight-semibold)",
            color: "var(--text)",
          }}
        >
          Read any paper at your level
        </h1>

        <AnimatePresence mode="wait">
          {phase === "drop" ? (
            <motion.div
              key="drop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div
                className="neu-inset"
                onClick={accept}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  accept();
                }}
                style={{
                  height: 180,
                  borderRadius: "var(--radius-lg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  cursor: "pointer",
                  transition: "transform 0.15s ease",
                  transform: dragging ? "scale(0.985)" : "none",
                }}
              >
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "var(--radius-md)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 20V7" />
                    <path d="M9.5 12.5L15 7l5.5 5.5" />
                    <path d="M6 21.5v1.5A2 2 0 0 0 8 25h14a2 2 0 0 0 2-2v-1.5" />
                  </svg>
                </span>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "var(--text-body)", fontWeight: "var(--weight-semibold)", color: "var(--text)" }}>
                    Drop a PDF, or click to browse
                  </div>
                  <div style={{ fontSize: "var(--text-caption)", color: "var(--text-faint)", marginTop: 3 }}>
                    We'll rebuild it into zoomable reading levels
                  </div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontSize: "var(--text-caption)",
                  color: "var(--text-muted)",
                  textAlign: "center",
                }}
              >
                Sample loaded · <span style={{ color: "var(--text)" }}>2303.14334v2.pdf</span> — The Semantic Reader Project
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "6px 4px 4px" }}>
                {STEPS.map((label, i) => {
                  const done = i < step;
                  const active = i === step;
                  return (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: done || active ? 1 : 0.35, x: 0 }}
                      transition={{ duration: 0.3 }}
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <span
                        className={done ? "neu-inset-sm" : "neu-raised-sm"}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: "var(--radius-full)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {done ? (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2.5 6.2l2.3 2.3L9.5 3.8" />
                          </svg>
                        ) : active ? (
                          <motion.span
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                            style={{
                              width: 11,
                              height: 11,
                              borderRadius: "var(--radius-full)",
                              border: "2px solid var(--accent-soft)",
                              borderTopColor: "var(--accent)",
                            }}
                          />
                        ) : (
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-faint)" }} />
                        )}
                      </span>
                      <span
                        style={{
                          fontSize: "var(--text-body)",
                          color: done || active ? "var(--text)" : "var(--text-faint)",
                          fontWeight: active ? "var(--weight-semibold)" : "var(--weight-regular)",
                        }}
                      >
                        {label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              <div
                className="neu-inset"
                style={{ marginTop: 22, height: 8, borderRadius: "var(--radius-full)", overflow: "hidden" }}
              >
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: `${Math.min(100, (step / STEPS.length) * 100)}%` }}
                  transition={{ duration: 0.5, ease: silk }}
                  style={{
                    height: "100%",
                    borderRadius: "var(--radius-full)",
                    background: "linear-gradient(90deg, var(--accent), var(--accent-2))",
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
