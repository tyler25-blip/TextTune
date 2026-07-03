import type { SpineNode } from "../lib/types";

interface Props {
  spine: SpineNode[];
  activeSource: string | null;
  onJump: (sourceId: string) => void;
}

// Right-side "where am I in the original" locator — minimal. Every section is a
// dot along a track; only the CURRENT section is named. The active dot itself is
// the position indicator, so it can never drift out of alignment.
export default function SectionRail({ spine, activeSource, onJump }: Props) {
  const n = spine.length;
  const idx = Math.max(0, spine.findIndex((s) => s.id === activeSource));
  const posOf = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 0);
  const active = spine[idx];

  return (
    <div
      style={{
        position: "fixed",
        right: 30,
        top: "16vh",
        height: "62vh",
        width: 310,
        zIndex: 15,
        pointerEvents: "none",
      }}
    >
      {/* faint connecting line behind the dots */}
      <div
        style={{
          position: "absolute",
          right: 4,
          top: 0,
          bottom: 0,
          width: 2,
          borderRadius: 2,
          background: "var(--surface-sunken)",
          boxShadow: "var(--neu-in-sm)",
        }}
      />

      {/* dots */}
      {spine.map((s, i) => {
        const on = i === idx;
        return (
          <button
            key={s.id}
            onClick={() => onJump(s.id)}
            title={`${s.role} — ${s.label}`}
            style={{
              position: "absolute",
              right: 0,
              top: `${posOf(i)}%`,
              transform: "translateY(-50%)",
              width: 12,
              height: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              padding: 0,
              pointerEvents: "auto",
            }}
          >
            <span
              style={{
                width: on ? 11 : 6,
                height: on ? 11 : 6,
                borderRadius: "var(--radius-full)",
                background: on ? "var(--marker)" : "var(--border-strong)",
                boxShadow: on ? "var(--neu-out-sm)" : "none",
                transition: "all 0.22s ease",
              }}
            />
          </button>
        );
      })}

      {/* only the current section is named, floating beside its dot */}
      <div
        style={{
          position: "absolute",
          right: 24,
          top: `${posOf(idx)}%`,
          transform: "translateY(-50%)",
          width: 270,
          textAlign: "right",
          transition: "top 0.25s ease",
        }}
      >
        <div className="eyebrow" style={{ color: "var(--accent)", fontSize: 8.5 }}>
          {active?.role}
        </div>
        <div
          style={{
            fontSize: "var(--text-caption)",
            fontWeight: "var(--weight-semibold)",
            color: "var(--text)",
            lineHeight: 1.2,
            marginTop: 1,
          }}
        >
          {active?.label}
        </div>
      </div>
    </div>
  );
}
