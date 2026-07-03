import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DOC } from "./data/doc";
import { resolveVersion } from "./lib/content";
import { LEVELS, clampIndex, nearestIndex } from "./lib/levels";
import ArticleView, { type ArticleHandle } from "./components/ArticleView";
import TopBar from "./components/TopBar";
import LevelRail from "./components/LevelRail";
import SectionRail from "./components/SectionRail";
import Controls from "./components/Controls";
import Onboarding from "./components/Onboarding";
import MindMapView from "./components/mindmap/MindMapView";

type Mode = "onboarding" | "article" | "map";

const WHEEL_THRESHOLD = 30; // accumulated ctrl-wheel delta to step one level

export default function App() {
  const doc = DOC;

  const [mode, setMode] = useState<Mode>("onboarding");
  const [idx, setIdx] = useState(0); // 0 = 5%, where onboarding lands
  const [dir, setDir] = useState(1);
  const [activeSource, setActiveSource] = useState<string | null>(doc.spine[0]?.id ?? null);
  const articleRef = useRef<ArticleHandle>(null);

  const level = LEVELS[idx];
  const version = useMemo(() => resolveVersion(doc, level), [doc, level]);

  const step = (d: number) =>
    setIdx((i) => {
      const n = clampIndex(i + d);
      if (n !== i) setDir(d);
      return n;
    });

  // Pinch / Ctrl+wheel is ALWAYS the semantic-zoom gesture; plain scroll reads
  // (article) or pans (map). Registered on window with capture so it intercepts
  // pinch before react-zoom-pan-pinch sees it in map mode.
  const accum = useRef(0);
  const modeRef = useRef(mode);
  const idxRef = useRef(idx);
  modeRef.current = mode;
  idxRef.current = idx;

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey || modeRef.current === "onboarding") return;
      e.preventDefault();
      e.stopPropagation();
      accum.current += e.deltaY;
      if (Math.abs(accum.current) < WHEEL_THRESHOLD) return;
      const zoomIn = accum.current < 0; // pinch-out (deltaY<0) = zoom in = more detail
      accum.current = 0;

      if (modeRef.current === "map") {
        if (zoomIn) {
          setDir(1);
          setMode("article"); // idx stays 0 → 5%
        }
        return;
      }
      // article mode
      if (zoomIn) {
        step(+1);
      } else if (idxRef.current === 0) {
        setDir(-1);
        setMode("map");
      } else {
        step(-1);
      }
    };
    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => window.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
  }, []);

  const pick = (target: number | "map") => {
    if (target === "map") {
      setDir(-1);
      setMode("map");
      return;
    }
    const n = nearestIndex(target);
    setDir(target > level ? 1 : -1);
    setIdx(n);
    setMode("article");
  };

  const toggleMap = () => {
    if (mode === "map") {
      setDir(1);
      setMode("article");
    } else {
      setDir(-1);
      setMode("map");
    }
  };

  const position = mode === "map" ? "Map" : `${level}%`;

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", position: "relative" }}>
      {mode !== "onboarding" && (
        <>
          <TopBar title={doc.meta.title} subtitle={doc.meta.subtitle ?? ""} position={position} />
          <LevelRail
            levels={LEVELS}
            current={level}
            mode={mode === "map" ? "map" : "article"}
            onPick={pick}
          />
          {mode === "article" && (
            <SectionRail
              spine={doc.spine}
              activeSource={activeSource}
              onJump={(id) => articleRef.current?.jumpTo(id)}
            />
          )}
          <Controls
            mode={mode === "map" ? "map" : "article"}
            level={level}
            onZoomIn={() => (mode === "map" ? toggleMap() : step(+1))}
            onZoomOut={() => (idx === 0 ? setMode("map") : step(-1))}
            onToggleMap={toggleMap}
          />
        </>
      )}

      <AnimatePresence mode="wait">
        {mode === "map" ? (
          <MindMapView key="map" />
        ) : mode === "article" ? (
          <motion.div
            key="article"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", inset: 0 }}
          >
            <ArticleView
              ref={articleRef}
              version={version}
              dir={dir}
              anchorSource={activeSource}
              onActiveSource={setActiveSource}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {mode === "onboarding" && (
          <Onboarding key="onboarding" onComplete={() => setMode("article")} />
        )}
      </AnimatePresence>
    </div>
  );
}
