import {
  DECOR_KINDS,
  GARLANDS,
  HATS,
  LIGHT_PALETTES,
  MAX_DECORATIONS,
  MAX_GIFTS,
  MAX_MESSAGE,
  PATTERNS,
  SKIES,
  STORAGE_KEY,
  TOPPERS,
  TREE_STYLES,
} from "../constant";
import type { Decoration, Design } from "../types";
import { createDefaultDesign, createId } from "./looks";

type Loose = Record<string, unknown>;

const asObject = (value: unknown): Loose =>
  value && typeof value === "object" ? (value as Loose) : {};

const asColor = (value: unknown, fallback: string) =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;

const asNumber = (
  value: unknown,
  min: number,
  max: number,
  fallback: number,
) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;

const asBoolean = (value: unknown, fallback: boolean) =>
  typeof value === "boolean" ? value : fallback;

function asOption<T extends string>(
  value: unknown,
  options: { id: T }[],
  fallback: T,
): T {
  return options.find((option) => option.id === value)?.id ?? fallback;
}

export function cleanMessage(value: string) {
  return value.replace(/\s+/g, " ").slice(0, MAX_MESSAGE);
}

export function sanitizeDesign(input: unknown): Design {
  const base = createDefaultDesign();
  const source = asObject(input);
  const tree = asObject(source.tree);
  const topper = asObject(source.topper);
  const garland = asObject(source.garland);
  const lights = asObject(source.lights);
  const scene = asObject(source.scene);

  const decorations = Array.isArray(source.decorations)
    ? source.decorations
        .slice(0, MAX_DECORATIONS)
        .map((entry): Decoration => {
          const item = asObject(entry);
          return {
            id: createId(),
            kind: asOption(item.kind, DECOR_KINDS, "ball"),
            color: asColor(item.color, "#c4202b"),
            height: asNumber(item.height, 0.05, 0.95, 0.4),
            angle: asNumber(item.angle, -Math.PI, Math.PI, 0),
          };
        })
    : base.decorations;

  return {
    tree: {
      style: asOption(tree.style, TREE_STYLES, base.tree.style),
      foliage: asColor(tree.foliage, base.tree.foliage),
      size: asNumber(tree.size, 0.7, 1.2, base.tree.size),
      snow: asBoolean(tree.snow, base.tree.snow),
    },
    decorations,
    topper: {
      kind: asOption(topper.kind, TOPPERS, base.topper.kind),
      color: asColor(topper.color, base.topper.color),
    },
    garland: {
      kind: asOption(garland.kind, GARLANDS, base.garland.kind),
      color: asColor(garland.color, base.garland.color),
      turns: Math.round(asNumber(garland.turns, 3, 8, base.garland.turns)),
    },
    lights: {
      on: asBoolean(lights.on, base.lights.on),
      palette:
        lights.palette === "custom"
          ? "custom"
          : asOption(lights.palette, LIGHT_PALETTES, "warm"),
      custom: asColor(lights.custom, base.lights.custom),
      pattern: asOption(lights.pattern, PATTERNS, base.lights.pattern),
      speed: asNumber(lights.speed, 0.2, 3, base.lights.speed),
      brightness: asNumber(lights.brightness, 0.3, 1.6, base.lights.brightness),
    },
    scene: {
      sky: asOption(scene.sky, SKIES, base.scene.sky),
      snowfall: asNumber(scene.snowfall, 0, 1, base.scene.snowfall),
      gifts: Math.round(asNumber(scene.gifts, 0, MAX_GIFTS, base.scene.gifts)),
      message:
        typeof scene.message === "string"
          ? cleanMessage(scene.message)
          : base.scene.message,
      snowman: asBoolean(scene.snowman, base.scene.snowman),
      scarf: asColor(scene.scarf, base.scene.scarf),
      hat: asOption(scene.hat, HATS, base.scene.hat),
      reindeer: asBoolean(scene.reindeer, base.scene.reindeer),
    },
  };
}

export function encodeDesign(design: Design) {
  const compact = {
    ...design,
    decorations: design.decorations.map((item) => [
      DECOR_KINDS.findIndex((kind) => kind.id === item.kind),
      item.color.slice(1),
      Math.round(item.height * 1000),
      Math.round(item.angle * 1000),
    ]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export function decodeDesign(text: string): Design | null {
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = asObject(JSON.parse(new TextDecoder().decode(bytes)));
    const decorations = Array.isArray(parsed.decorations)
      ? parsed.decorations.filter(Array.isArray).map((item) => ({
          kind: DECOR_KINDS[Number(item[0])]?.id,
          color: `#${String(item[1])}`,
          height: Number(item[2]) / 1000,
          angle: Number(item[3]) / 1000,
        }))
      : [];
    return sanitizeDesign({ ...parsed, decorations });
  } catch {
    return null;
  }
}

function sharedCode() {
  return new URLSearchParams(window.location.hash.slice(1)).get("tree");
}

export function consumeShareLink() {
  if (sharedCode()) {
    window.history.replaceState(null, "", window.location.pathname);
  }
  const onHashChange = () => {
    if (sharedCode()) window.location.reload();
  };
  window.addEventListener("hashchange", onHashChange);
  return () => window.removeEventListener("hashchange", onHashChange);
}

export function loadDesign(): Design {
  const shared = sharedCode();
  if (shared) {
    const design = decodeDesign(shared);
    if (design) return design;
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return sanitizeDesign(JSON.parse(saved));
  } catch {
    return createDefaultDesign();
  }
  return createDefaultDesign();
}

export function saveDesign(design: Design) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(design));
    return true;
  } catch {
    return false;
  }
}

export function shareUrl(design: Design) {
  return `${window.location.origin}${window.location.pathname}#tree=${encodeDesign(design)}`;
}
