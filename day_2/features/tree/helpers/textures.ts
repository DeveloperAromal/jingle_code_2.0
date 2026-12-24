import * as THREE from "three";

let glow: THREE.CanvasTexture | null = null;

export function glowTexture() {
  if (glow) return glow;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gradient.addColorStop(0.6, "rgba(255,255,255,0.1)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  glow = new THREE.CanvasTexture(canvas);
  return glow;
}

export function createSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 420;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function wrapWords(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function paintSign(texture: THREE.CanvasTexture, text: string) {
  const family = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-grenze-gotisch")
    .trim();
  const font = (size: number) => `600 ${size}px ${family || "serif"}`;
  await document.fonts.load(font(100)).catch(() => []);

  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext("2d");
  if (!context) return;
  const { width, height } = canvas;
  context.clearRect(0, 0, width, height);
  let size = 210;
  let lines: string[] = [];
  for (; size > 50; size -= 8) {
    context.font = font(size);
    lines = wrapWords(context, text.trim(), width - 80);
    const widest = Math.max(
      0,
      ...lines.map((line) => context.measureText(line).width),
    );
    if (widest <= width - 80 && lines.length * size * 0.98 <= height - 20) break;
  }
  context.textAlign = "center";
  context.textBaseline = "middle";
  lines.forEach((line, i) => {
    const y = height / 2 + (i - (lines.length - 1) / 2) * size * 0.95;
    context.fillStyle = "rgba(30,17,9,0.6)";
    context.fillText(line, width / 2 + 4, y + 6);
    context.fillStyle = "#f7f1df";
    context.fillText(line, width / 2, y);
  });
  texture.needsUpdate = true;
}
