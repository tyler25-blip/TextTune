import { SIMPLIFY_MAX } from "../lib/levels";

interface Props {
  levels: number[];
  current: number; // active level %
  mode: "article" | "map";
  onPick: (target: number | "map") => void;
}

const TOP = 5; // now at the TOP of the track
const BOT = 150; // at the bottom
const span = BOT - TOP;
// vertical position (0 = top/5%, 1 = bottom/150%) for a level
const posOf = (l: number) => (l - TOP) / span;
const junction = posOf(SIMPLIFY_MAX) * 100; // where the two axes meet

// Description of the authored content a level resolves to (label matches what's
// actually shown, since intermediate ticks snap down to these).
const DESC: [number, string][] = [
  [5, "Simplest language"],
  [25, "Plain language"],
  [50, "Plain summary"],
  [75, "Detailed summary"],
  [100, "Original text"],
  [115, "Original + key notes"],
  [135, "Original + more notes"],
  [150, "Original + full notes"],
];
function descFor(level: number): string {
  let d = DESC[0][1];
  for (const [a, t] of DESC) if (a <= level) d = t;
  return d;
}

// Left-side depth ladder — minimal. Order reversed: the Map sits at the very
// top (most zoomed-out), then 5% → 150% downward. The two-segment track (blue =
// simplify 5→100, violet = augment 100→150) and a tick for every stop stay, but
// only the CURRENT stop is labelled.
export default function LevelRail({ levels, current, mode, onPick }: Props) {
  const railH = "60vh";
  const inMap = mode === "map";

  return (
    <div
      style={{
        position: "fixed",
        left: 30,
        top: "15vh",
        zIndex: 15,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      {/* Map stop — at the top */}
      <button
        onClick={() => onPick("map")}
        title="Map — the paper at a glance"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: 0,
          marginBottom: 18,
        }}
      >
        <span
          className={inMap ? "neu-inset-sm" : "neu-raised-sm"}
          style={{
            flexShrink: 0,
            width: 22,
            height: 22,
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
               stroke={inMap ? "var(--accent)" : "var(--text-faint)"} strokeWidth="1.3">
            <circle cx="6" cy="2.6" r="1.4" />
            <circle cx="2.6" cy="9" r="1.4" />
            <circle cx="9.4" cy="9" r="1.4" />
            <line x1="6" y1="4" x2="3.2" y2="7.7" />
            <line x1="6" y1="4" x2="8.8" y2="7.7" />
          </svg>
        </span>
        {inMap && (
          <span style={{ textAlign: "left", lineHeight: 1.1 }}>
            <span style={{ fontSize: "var(--text-caption)", fontWeight: "var(--weight-semibold)", color: "var(--accent)" }}>
              Map
            </span>
            <span style={{ display: "block", fontSize: 9.5, color: "var(--text-faint)", marginTop: 1 }}>
              paper at a glance
            </span>
          </span>
        )}
        {!inMap && (
          <span style={{ fontSize: "var(--text-caption)", fontWeight: "var(--weight-medium)", color: "var(--text-faint)" }}>
            Map
          </span>
        )}
      </button>

      {/* axis body */}
      <div style={{ position: "relative", height: railH, width: 160, marginLeft: 1 }}>
        {/* grey base track */}
        <div
          style={{
            position: "absolute",
            left: 5,
            top: 0,
            bottom: 0,
            width: 5,
            borderRadius: 3,
            background: "var(--surface-sunken)",
            boxShadow: "var(--neu-in-sm)",
          }}
        />
        {/* simplify segment (5→100, blue) — top portion */}
        <div
          style={{
            position: "absolute",
            left: 5,
            top: 0,
            height: `${junction}%`,
            width: 5,
            borderRadius: 3,
            background: "linear-gradient(var(--accent-soft), var(--accent))",
          }}
        />
        {/* augment segment (100→150, violet) — bottom portion */}
        <div
          style={{
            position: "absolute",
            left: 5,
            top: `${junction}%`,
            bottom: 0,
            width: 5,
            borderRadius: 3,
            background: "linear-gradient(var(--accent-2), var(--accent-2-soft))",
          }}
        />

        {/* ticks — every stop keeps its bar; only the current one is labelled */}
        {levels.map((l) => {
          const on = !inMap && l === current;
          const top = `${posOf(l) * 100}%`;
          const hue = l >= SIMPLIFY_MAX ? "var(--accent-2)" : "var(--accent)";
          return (
            <button
              key={l}
              onClick={() => onPick(l)}
              title={`${l}%`}
              style={{
                position: "absolute",
                left: 0,
                top,
                transform: "translateY(-50%)",
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <span
                style={{
                  display: "block",
                  width: on ? 22 : 11,
                  height: on ? 4 : 2,
                  borderRadius: 2,
                  background: on ? hue : "var(--border-strong)",
                  flexShrink: 0,
                  transition: "width 0.18s ease, background 0.18s ease",
                }}
              />
              {on && (
                <span style={{ textAlign: "left", lineHeight: 1.1, whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: "var(--text-caption)", fontWeight: "var(--weight-semibold)", color: hue }}>
                    {l}%
                  </span>
                  <span style={{ display: "block", fontSize: 9.5, color: "var(--text-faint)", marginTop: 1 }}>
                    {descFor(l)}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
