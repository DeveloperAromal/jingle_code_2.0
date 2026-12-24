import { LOOKS, MAX_DECORATIONS } from "../constant";
import type { Decoration, Design } from "../types";
import { createRandom } from "./random";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

let counter = 0;

export function createId() {
  counter += 1;
  return `${Date.now().toString(36)}${counter.toString(36)}`;
}

function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function spreadDecorations(
  lookId: string,
  count: number,
  seed: number,
): Decoration[] {
  const look = LOOKS.find((item) => item.id === lookId) ?? LOOKS[0];
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    const u = (i + 0.5) / count;
    return {
      id: createId(),
      kind: look.kinds[Math.floor(random() * look.kinds.length)],
      color: look.colors[Math.floor(random() * look.colors.length)],
      height: 0.07 + (1 - Math.pow(1 - u, 0.6)) * 0.82,
      angle: wrapAngle(i * GOLDEN + (random() - 0.5) * 0.25),
    };
  });
}

export function applyLookTo(design: Design, lookId: string): Design {
  const look = LOOKS.find((item) => item.id === lookId) ?? LOOKS[0];
  return {
    ...design,
    tree: { ...design.tree, foliage: look.foliage, snow: look.snow },
    decorations: spreadDecorations(look.id, 64, Date.now()),
    topper: look.topper,
    garland: look.garland,
    lights: { ...design.lights, on: true, palette: look.palette },
  };
}

export function findOpenSpot(decorations: Decoration[]) {
  let best = { height: 0.4, angle: 0 };
  let bestDistance = -1;
  for (let i = 0; i < 60; i++) {
    const height = 0.08 + Math.random() * 0.75;
    const angle = (Math.random() - 0.5) * Math.PI * 1.1;
    const nearest = decorations.reduce((closest, item) => {
      const around = wrapAngle(item.angle - angle) * (1.05 - height) * 1.4;
      return Math.min(closest, Math.hypot(around, (item.height - height) * 4.2));
    }, Infinity);
    if (nearest > bestDistance) {
      bestDistance = nearest;
      best = { height, angle };
    }
  }
  return best;
}

export function createDefaultDesign(): Design {
  const look = LOOKS[0];
  return {
    tree: { style: "fir", foliage: look.foliage, size: 1, snow: true },
    decorations: spreadDecorations(look.id, 64, 2412).slice(0, MAX_DECORATIONS),
    topper: look.topper,
    garland: look.garland,
    lights: {
      on: true,
      palette: look.palette,
      custom: "#ff5fa2",
      pattern: "twinkle",
      speed: 1,
      brightness: 1,
    },
    scene: {
      sky: "aurora",
      snowfall: 0.6,
      gifts: 5,
      message: "Merry Christmas",
      snowman: true,
      scarf: "#c4202b",
      hat: "top",
      reindeer: true,
    },
  };
}
