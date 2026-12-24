import { heightAt, tierRadius, type TreeProfile } from "./profile";

const HANG = 0.22;

export function surfaceRadius(profile: TreeProfile, height: number) {
  const below = height - HANG / profile.height;
  return (
    Math.max(tierRadius(profile, height), tierRadius(profile, below)) * 0.97 +
    0.05
  );
}

export function decorationPosition(
  profile: TreeProfile,
  height: number,
  angle: number,
): [number, number, number] {
  const radius = surfaceRadius(profile, height);
  return [
    Math.sin(angle) * radius,
    heightAt(profile, height) + 0.06,
    Math.cos(angle) * radius,
  ];
}

export function pointToPlacement(
  profile: TreeProfile,
  point: { x: number; y: number; z: number },
) {
  const height = (point.y - profile.base) / profile.height;
  return {
    height: Math.min(0.95, Math.max(0.05, height)),
    angle: Math.atan2(point.x, point.z),
  };
}
