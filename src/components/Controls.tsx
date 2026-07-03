interface Props {
  mode: "article" | "map";
  level: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleMap: () => void;
}

const btn: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: "var(--radius-sm)",
  fontSize: 16,
  lineHeight: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

// Bottom-right semantic-zoom cluster. − / + step levels; the map toggle drops to
// (or rises from) the mind-map — the same move as zooming below 5%.
export default function Controls({ mode, level, onZoomIn, onZoomOut, onToggleMap }: Props) {
  const inMap = mode === "map";
  return (
    <div
      style={{
        position: "fixed",
        left: 24,
        bottom: 24,
        zIndex: 16,
        display: "flex",
        alignItems: "center",
        gap: 7,
      }}
    >
      <span
        className="neu-inset"
        style={{
          minWidth: 50,
          height: 34,
          padding: "0 10px",
          borderRadius: "var(--radius-sm)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "var(--text-annotation)",
          fontWeight: "var(--weight-semibold)",
          color: inMap ? "var(--accent)" : "var(--text)",
        }}
      >
        {inMap ? "Map" : `${level}%`}
      </span>

      <button
        className="neu-btn"
        style={{ ...btn, color: inMap ? "var(--accent)" : "var(--text-muted)" }}
        onClick={onToggleMap}
        aria-label="Toggle mind-map"
        title="Mind-map overview"
      >
        <svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="9" cy="3.6" r="2" />
          <circle cx="3.8" cy="13.5" r="2" />
          <circle cx="14.2" cy="13.5" r="2" />
          <line x1="9" y1="5.6" x2="4.6" y2="11.7" />
          <line x1="9" y1="5.6" x2="13.4" y2="11.7" />
        </svg>
      </button>

      <button
        className="neu-btn"
        style={btn}
        onClick={onZoomOut}
        aria-label="Less detail"
        disabled={inMap}
      >
        –
      </button>
      <button className="neu-btn" style={btn} onClick={onZoomIn} aria-label="More detail">
        +
      </button>
    </div>
  );
}
