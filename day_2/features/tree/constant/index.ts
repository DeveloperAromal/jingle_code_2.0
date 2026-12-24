import type {
  DecorKind,
  Design,
  GarlandKind,
  HatKind,
  LightPalette,
  LightPattern,
  SkyId,
  TopperKind,
  TreeStyleId,
} from "../types";

export const MAX_DECORATIONS = 160;
export const MAX_GIFTS = 8;
export const MAX_MESSAGE = 36;
export const STORAGE_KEY = "trim-the-tree";
export const PANEL_WIDTH = 356;

type Option<T extends string> = { id: T; name: string };

export const TREE_STYLES: Option<TreeStyleId>[] = [
  { id: "fir", name: "Fir" },
  { id: "spruce", name: "Spruce" },
  { id: "alpine", name: "Alpine" },
  { id: "bushy", name: "Bushy" },
  { id: "paper", name: "Paper" },
];

export const DECOR_KINDS: Option<DecorKind>[] = [
  { id: "ball", name: "Ornament" },
  { id: "finial", name: "Teardrop" },
  { id: "bell", name: "Bell" },
  { id: "star", name: "Star" },
  { id: "bow", name: "Bow" },
  { id: "cane", name: "Candy cane" },
  { id: "snowflake", name: "Snowflake" },
  { id: "gingerbread", name: "Gingerbread" },
];

export const TOPPERS: Option<TopperKind>[] = [
  { id: "star", name: "Star" },
  { id: "angel", name: "Angel" },
  { id: "snowflake", name: "Snowflake" },
  { id: "bow", name: "Bow" },
  { id: "none", name: "None" },
];

export const GARLANDS: Option<GarlandKind>[] = [
  { id: "ribbon", name: "Ribbon" },
  { id: "beads", name: "Beads" },
  { id: "tinsel", name: "Tinsel" },
  { id: "none", name: "None" },
];

export const PATTERNS: Option<LightPattern>[] = [
  { id: "steady", name: "Steady" },
  { id: "twinkle", name: "Twinkle" },
  { id: "chase", name: "Chase" },
  { id: "breathe", name: "Breathe" },
];

export const HATS: Option<HatKind>[] = [
  { id: "top", name: "Top hat" },
  { id: "santa", name: "Santa hat" },
  { id: "none", name: "No hat" },
];

export const SKIES: Option<SkyId>[] = [
  { id: "aurora", name: "Aurora" },
  { id: "dusk", name: "Dusk" },
  { id: "morning", name: "Morning" },
];

export const DECOR_COLORS = [
  { value: "#c4202b", name: "Berry" },
  { value: "#7d1128", name: "Cranberry" },
  { value: "#e0a834", name: "Gold" },
  { value: "#c26a3d", name: "Copper" },
  { value: "#f3f4ef", name: "Snow" },
  { value: "#b9c3c7", name: "Silver" },
  { value: "#1f7a4d", name: "Pine" },
  { value: "#8fc9a3", name: "Mint" },
  { value: "#8cc4e0", name: "Ice" },
  { value: "#24427a", name: "Midnight" },
  { value: "#e48aa4", name: "Rose" },
];

export const FOLIAGE_COLORS = [
  { value: "#2f6f45", name: "Pine green" },
  { value: "#1d4a36", name: "Deep forest" },
  { value: "#5f8f4a", name: "Moss" },
  { value: "#5d8a8c", name: "Blue spruce" },
  { value: "#dfe8e4", name: "White" },
  { value: "#d99aac", name: "Blush" },
  { value: "#39413d", name: "Charcoal" },
];

export const LIGHT_PALETTES: {
  id: Exclude<LightPalette, "custom">;
  name: string;
  colors: string[];
}[] = [
  { id: "warm", name: "Candle", colors: ["#ffb458", "#ffc678", "#ffa63f"] },
  { id: "frost", name: "Frost", colors: ["#e6f3ff", "#a9d6ff", "#ffffff"] },
  { id: "emerald", name: "Emerald", colors: ["#46e08c", "#b8ffd4", "#1fc06d"] },
  { id: "candy", name: "Candy", colors: ["#ff3b3b", "#fff1e6"] },
  {
    id: "rainbow",
    name: "Party",
    colors: ["#ff4040", "#ffb52e", "#3ddc7a", "#42a5ff", "#ff6fb1"],
  },
];

export type SkySettings = {
  top: string;
  horizon: string;
  fog: string;
  aurora: number;
  stars: number;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  key: string;
  keyIntensity: number;
  environment: number;
};

export const SKY_SETTINGS: Record<SkyId, SkySettings> = {
  aurora: {
    top: "#050d14",
    horizon: "#1d4644",
    fog: "#16353a",
    aurora: 1,
    stars: 1,
    hemiSky: "#8fc5c0",
    hemiGround: "#35505a",
    hemi: 0.55,
    key: "#b9d4ff",
    keyIntensity: 0.95,
    environment: 0.36,
  },
  dusk: {
    top: "#27325c",
    horizon: "#f0a27e",
    fog: "#a87e8c",
    aurora: 0,
    stars: 0.35,
    hemiSky: "#c3b4e0",
    hemiGround: "#8a6f80",
    hemi: 0.8,
    key: "#ffc09a",
    keyIntensity: 1.5,
    environment: 0.4,
  },
  morning: {
    top: "#7fb0cf",
    horizon: "#eef5f4",
    fog: "#dbe8ea",
    aurora: 0,
    stars: 0,
    hemiSky: "#e6f3ff",
    hemiGround: "#b9c8cc",
    hemi: 1.25,
    key: "#fff3dc",
    keyIntensity: 2.1,
    environment: 0.6,
  },
};

export type Look = {
  id: string;
  name: string;
  swatch: string[];
  kinds: DecorKind[];
  colors: string[];
  topper: Design["topper"];
  garland: Design["garland"];
  palette: LightPalette;
  foliage: string;
  snow: boolean;
};

export const LOOKS: Look[] = [
  {
    id: "classic",
    name: "Classic",
    swatch: ["#c4202b", "#e0a834", "#2f6f45"],
    kinds: ["ball", "bell", "ball", "bow", "cane", "star", "ball", "gingerbread"],
    colors: ["#c4202b", "#e0a834", "#c4202b", "#f3f4ef"],
    topper: { kind: "star", color: "#f0b93a" },
    garland: { kind: "beads", color: "#e0a834", turns: 5 },
    palette: "warm",
    foliage: "#2f6f45",
    snow: true,
  },
  {
    id: "frost",
    name: "Frost",
    swatch: ["#f3f4ef", "#8cc4e0", "#5d8a8c"],
    kinds: ["snowflake", "ball", "finial", "snowflake", "star", "ball"],
    colors: ["#f3f4ef", "#8cc4e0", "#b9c3c7", "#24427a"],
    topper: { kind: "snowflake", color: "#e9f4fb" },
    garland: { kind: "tinsel", color: "#c9d3d8", turns: 5 },
    palette: "frost",
    foliage: "#5d8a8c",
    snow: true,
  },
  {
    id: "forest",
    name: "Forest",
    swatch: ["#1d4a36", "#c26a3d", "#8fc9a3"],
    kinds: ["gingerbread", "ball", "bow", "bell", "finial", "gingerbread"],
    colors: ["#c26a3d", "#8fc9a3", "#f3f4ef", "#1f7a4d"],
    topper: { kind: "bow", color: "#c26a3d" },
    garland: { kind: "ribbon", color: "#f3f4ef", turns: 4 },
    palette: "warm",
    foliage: "#1d4a36",
    snow: false,
  },
  {
    id: "sweets",
    name: "Sweet shop",
    swatch: ["#dfe8e4", "#e48aa4", "#c4202b"],
    kinds: ["cane", "ball", "bow", "cane", "gingerbread", "star"],
    colors: ["#e48aa4", "#c4202b", "#8fc9a3", "#e48aa4"],
    topper: { kind: "angel", color: "#f7dfe6" },
    garland: { kind: "ribbon", color: "#c4202b", turns: 5 },
    palette: "rainbow",
    foliage: "#dfe8e4",
    snow: false,
  },
];

export const GIFT_COLORS = [
  { paper: "#a81f2d", ribbon: "#f0d9a0" },
  { paper: "#1f6b48", ribbon: "#f3f4ef" },
  { paper: "#ece7da", ribbon: "#a81f2d" },
  { paper: "#d9a441", ribbon: "#7d1128" },
  { paper: "#22363a", ribbon: "#8fc9a3" },
  { paper: "#8cb8cf", ribbon: "#f3f4ef" },
  { paper: "#8fc9a3", ribbon: "#174830" },
  { paper: "#d98299", ribbon: "#f3f4ef" },
];
