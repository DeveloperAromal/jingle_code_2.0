import type { TreeStyleId } from "../helpers/profile";

export type { TreeStyleId };

export type DecorKind =
  | "ball"
  | "finial"
  | "bell"
  | "star"
  | "bow"
  | "cane"
  | "snowflake"
  | "gingerbread";

export type TopperKind = "star" | "angel" | "snowflake" | "bow" | "none";
export type GarlandKind = "none" | "ribbon" | "beads" | "tinsel";
export type LightPalette =
  | "warm"
  | "frost"
  | "emerald"
  | "candy"
  | "rainbow"
  | "custom";
export type LightPattern = "steady" | "twinkle" | "chase" | "breathe";
export type SkyId = "aurora" | "dusk" | "morning";
export type HatKind = "top" | "santa" | "none";

export type Decoration = {
  id: string;
  kind: DecorKind;
  color: string;
  height: number;
  angle: number;
};

export type Design = {
  tree: {
    style: TreeStyleId;
    foliage: string;
    size: number;
    snow: boolean;
  };
  decorations: Decoration[];
  topper: { kind: TopperKind; color: string };
  garland: { kind: GarlandKind; color: string; turns: number };
  lights: {
    on: boolean;
    palette: LightPalette;
    custom: string;
    pattern: LightPattern;
    speed: number;
    brightness: number;
  };
  scene: {
    sky: SkyId;
    snowfall: number;
    gifts: number;
    message: string;
    snowman: boolean;
    scarf: string;
    hat: HatKind;
    reindeer: boolean;
  };
};

export type Brush = { kind: DecorKind; color: string };

export type TreeContextValue = {
  design: Design;
  brush: Brush;
  selected: Decoration | null;
  canUndo: boolean;
  canRedo: boolean;
  update: (change: (design: Design) => Design, mergeKey?: string) => void;
  undo: () => void;
  redo: () => void;
  setBrush: (brush: Brush) => void;
  select: (id: string | null) => void;
  hang: (height: number, angle: number) => void;
  hangAnywhere: () => void;
  move: (id: string, height: number, angle: number, mergeKey?: string) => void;
  recolor: (id: string, color: string) => void;
  remove: (id: string) => void;
  clearDecorations: () => void;
  applyLook: (lookId: string) => void;
  addGift: () => void;
};
