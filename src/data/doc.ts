import type { LeveledDoc, SpineNode, Version } from "../lib/types";
import { LEVELS } from "../lib/levels";
import spine from "./spine.json";
import L005 from "./levels/L005.json";
import L015 from "./levels/L015.json";
import L025 from "./levels/L025.json";
import L035 from "./levels/L035.json";
import L050 from "./levels/L050.json";
import L065 from "./levels/L065.json";
import L075 from "./levels/L075.json";
import L090 from "./levels/L090.json";
import L100 from "./levels/L100.json";
import L115 from "./levels/L115.json";
import L125 from "./levels/L125.json";
import L135 from "./levels/L135.json";
import L145 from "./levels/L145.json";
import L150 from "./levels/L150.json";

export const DOC: LeveledDoc = {
  meta: {
    title: "The Semantic Reader Project",
    subtitle: "Lo, Chang et al. · arXiv 2303.14334",
  },
  levels: LEVELS,
  spine: spine as SpineNode[],
  versions: {
    "5": L005 as Version,
    "15": L015 as Version,
    "25": L025 as Version,
    "35": L035 as Version,
    "50": L050 as Version,
    "65": L065 as Version,
    "75": L075 as Version,
    "90": L090 as Version,
    "100": L100 as Version,
    "115": L115 as Version,
    "125": L125 as Version,
    "135": L135 as Version,
    "145": L145 as Version,
    "150": L150 as Version,
  },
};
