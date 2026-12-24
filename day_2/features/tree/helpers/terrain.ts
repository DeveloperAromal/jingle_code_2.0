export function groundHeight(x: number, z: number) {
  const distance = Math.hypot(x, z);
  const rise = Math.min(1, Math.max(0, (distance - 4.6) / 9));
  const ease = rise * rise * (3 - 2 * rise);
  const rolls =
    Math.sin(x * 0.31 + 1.2) * Math.cos(z * 0.27 - 0.4) * 0.75 +
    Math.sin(x * 0.13 - z * 0.17) * 0.9;
  return ease * (0.55 + rolls) + Math.sin(x * 1.3) * Math.cos(z * 1.1) * 0.025;
}
