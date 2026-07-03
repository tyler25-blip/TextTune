interface Props {
  title: string;
  subtitle: string;
  position: string; // "Map" or "N%"
}

// Pinned, beautified title pill. Capped width so it never reaches the rails,
// and short enough that the article's 120px top padding always clears it.
export default function TopBar({ title, subtitle, position }: Props) {
  return (
    <header
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 20,
        width: "min(560px, calc(100vw - 460px))",
        pointerEvents: "none",
      }}
    >
      <div
        className="neu-raised"
        style={{
          pointerEvents: "auto",
          height: 56,
          borderRadius: "var(--radius-full)",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 18px",
        }}
      >
        {/* document glyph */}
        <span
          className="neu-inset"
          style={{
            flexShrink: 0,
            width: 34,
            height: 34,
            borderRadius: "var(--radius-sm)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-hidden
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--accent)" strokeWidth="1.4">
            <rect x="3" y="1.5" width="10" height="13" rx="1.5" />
            <line x1="5.5" y1="5" x2="10.5" y2="5" />
            <line x1="5.5" y1="8" x2="10.5" y2="8" />
            <line x1="5.5" y1="11" x2="8.5" y2="11" />
          </svg>
        </span>

        <div style={{ minWidth: 0, flex: 1, textAlign: "center" }}>
          <div
            style={{
              fontSize: "var(--text-caption)",
              fontWeight: "var(--weight-semibold)",
              color: "var(--text)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 11,
              color: "var(--text-faint)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* current position chip */}
        <span
          className="neu-inset"
          style={{
            flexShrink: 0,
            minWidth: 48,
            height: 30,
            padding: "0 12px",
            borderRadius: "var(--radius-full)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "var(--text-caption)",
            fontWeight: "var(--weight-semibold)",
            color: "var(--accent)",
          }}
        >
          {position}
        </span>
      </div>
    </header>
  );
}
