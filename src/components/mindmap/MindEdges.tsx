import type { PositionedEdge } from "./layout";

interface Props {
  edges: PositionedEdge[];
  width: number;
  height: number;
}

// One SVG layer. Tree edges are vertical S-curves connecting root → branch →
// leaf.
export default function MindEdges({ edges, width, height }: Props) {
  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
    >
      {edges.map((e) => {
        const dy = Math.max(24, (e.ty - e.sy) / 2);
        const d = `M ${e.sx},${e.sy} C ${e.sx},${e.sy + dy} ${e.tx},${e.ty - dy} ${e.tx},${e.ty}`;
        return (
          <path key={e.id} d={d} fill="none" stroke={e.color} strokeWidth={1.75} opacity={0.5} />
        );
      })}
    </svg>
  );
}
