import { useEffect, useMemo, useRef } from "react";
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { AnimatePresence } from "framer-motion";
import { computeLayout } from "./layout";
import type { MindMap } from "./mapTypes";
import MindEdges from "./MindEdges";
import MindNode from "./MindNode";

interface Props {
  map: MindMap;
  collapsed: Set<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onClear: () => void;
}

const FIT_SCALE = 0.82;

// Pan/zoom canvas for the mind-map. Plain wheel + drag + the on-canvas zoom
// buttons control the local view; the app's capture-phase Ctrl+wheel handler
// intercepts pinch for level travel before it ever reaches this wrapper.
export default function MindMapCanvas({
  map,
  collapsed,
  selectedId,
  onSelect,
  onToggle,
  onClear,
}: Props) {
  const ref = useRef<ReactZoomPanPinchRef>(null);
  const layout = useMemo(() => computeLayout(map, collapsed), [map, collapsed]);
  const focusId = map.root?.id;

  // Recenter on mount.
  useEffect(() => {
    if (!focusId) return;
    const t = setTimeout(() => {
      ref.current?.zoomToElement(`mm-node-${focusId}`, FIT_SCALE, 0);
    }, 60);
    return () => clearTimeout(t);
  }, [focusId]);

  const zbtn: React.CSSProperties = {
    width: 40,
    height: 40,
    borderRadius: "var(--radius-md)",
    fontSize: 17,
    fontWeight: 600,
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <TransformWrapper
      ref={ref}
      initialScale={FIT_SCALE}
      minScale={0.25}
      maxScale={2.2}
      limitToBounds={false}
      centerOnInit={false}
      wheel={{ step: 0.08 }}
      doubleClick={{ disabled: true }}
    >
      {({ zoomIn, zoomOut }) => (
        <>
          <TransformComponent
            wrapperStyle={{ width: "100%", height: "100%" }}
            contentStyle={{ width: layout.width, height: layout.height }}
          >
            <div
              onClick={onClear}
              style={{ position: "relative", width: layout.width, height: layout.height }}
            >
              <MindEdges edges={layout.edges} width={layout.width} height={layout.height} />
              <AnimatePresence>
                {layout.nodes.map((pn) => (
                  <MindNode
                    key={pn.id}
                    pn={pn}
                    selected={pn.id === selectedId}
                    onSelect={onSelect}
                    onToggle={onToggle}
                  />
                ))}
              </AnimatePresence>
            </div>
          </TransformComponent>

          {/* local map zoom cluster, offset above the global Controls */}
          <div
            style={{
              position: "fixed",
              right: 24,
              bottom: 92,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              zIndex: 10,
            }}
          >
            <button className="neu-btn" style={zbtn} onClick={() => zoomIn()} aria-label="Zoom in map">
              +
            </button>
            <button className="neu-btn" style={zbtn} onClick={() => zoomOut()} aria-label="Zoom out map">
              –
            </button>
            <button
              className="neu-btn"
              style={{ ...zbtn, fontSize: "var(--text-caption)" }}
              onClick={() => focusId && ref.current?.zoomToElement(`mm-node-${focusId}`, FIT_SCALE, 400)}
              aria-label="Fit map to screen"
            >
              Fit
            </button>
          </div>
        </>
      )}
    </TransformWrapper>
  );
}
