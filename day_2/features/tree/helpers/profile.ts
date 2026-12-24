export type TreeProfile = {
  height: number;
  base: number;
  radius: number;
  curve: number;
  tiers: number;
  scallop: number;
  droop: number;
  sprigs: number;
  sprigLength: number;
};

export const TREE_PROFILES = {
  fir: {
    height: 4.3,
    base: 0.42,
    radius: 1.62,
    curve: 0.92,
    tiers: 8,
    scallop: 0.16,
    droop: 0.3,
    sprigs: 640,
    sprigLength: 0.8,
  },
  spruce: {
    height: 4.9,
    base: 0.36,
    radius: 1.08,
    curve: 0.86,
    tiers: 12,
    scallop: 0.14,
    droop: 0.55,
    sprigs: 600,
    sprigLength: 0.66,
  },
  alpine: {
    height: 4.6,
    base: 0.5,
    radius: 1.6,
    curve: 1,
    tiers: 6,
    scallop: 0.42,
    droop: 0.16,
    sprigs: 620,
    sprigLength: 0.78,
  },
  bushy: {
    height: 3.7,
    base: 0.3,
    radius: 1.72,
    curve: 0.62,
    tiers: 7,
    scallop: 0.08,
    droop: 0.12,
    sprigs: 700,
    sprigLength: 0.72,
  },
  paper: {
    height: 4.2,
    base: 0.42,
    radius: 1.5,
    curve: 0.95,
    tiers: 6,
    scallop: 0.34,
    droop: 0,
    sprigs: 0,
    sprigLength: 0,
  },
} satisfies Record<string, TreeProfile>;

export type TreeStyleId = keyof typeof TREE_PROFILES;

export function smoothRadius(profile: TreeProfile, t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  const tuck = Math.min(1, 0.8 + clamped * 5);
  return profile.radius * Math.pow(1 - clamped, profile.curve) * tuck + 0.02;
}

export function tierRadius(profile: TreeProfile, t: number) {
  const phase = (Math.min(0.9999, Math.max(0, t)) * profile.tiers) % 1;
  return smoothRadius(profile, t) * (1 - profile.scallop * phase);
}

export function heightAt(profile: TreeProfile, t: number) {
  return profile.base + t * profile.height;
}

export function topOf(profile: TreeProfile) {
  return profile.base + profile.height;
}
