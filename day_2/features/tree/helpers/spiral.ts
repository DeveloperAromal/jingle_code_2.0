import * as THREE from "three";
import { heightAt, smoothRadius, type TreeProfile } from "./profile";

export type SpiralPoint = { position: THREE.Vector3; outward: THREE.Vector3 };

export function spiral(
  profile: TreeProfile,
  turns: number,
  offset: number,
  spacing: number,
  sag: number,
): SpiralPoint[] {
  const samples = 900;
  const raw: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const s = i / samples;
    const t = 0.035 + (1 - Math.pow(1 - s, 0.82)) * 0.9;
    const angle = offset + s * turns * Math.PI * 2;
    const radius =
      smoothRadius(profile, t) * (1 - profile.scallop * 0.42) + 0.035;
    const drop = Math.abs(Math.sin(angle * 3.5)) * sag * Math.min(1, radius);
    raw.push(
      new THREE.Vector3(
        Math.sin(angle) * radius,
        heightAt(profile, t) - drop,
        Math.cos(angle) * radius,
      ),
    );
  }
  const points: SpiralPoint[] = [];
  let travelled = spacing;
  for (let i = 1; i < raw.length; i++) {
    travelled += raw[i].distanceTo(raw[i - 1]);
    if (travelled < spacing) continue;
    travelled = 0;
    const position = raw[i].clone();
    const outward = new THREE.Vector3(position.x, 0, position.z).normalize();
    points.push({ position, outward });
  }
  return points;
}

export function ribbonGeometry(points: SpiralPoint[], half: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  const across = new THREE.Vector3();
  points.forEach(({ position, outward }, i) => {
    const twist = Math.sin(i * 0.23) * 0.35;
    across.set(outward.x * twist, 1, outward.z * twist).normalize();
    const lift = 0.03;
    for (const side of [1, -1]) {
      positions.push(
        position.x + outward.x * lift + across.x * half * side,
        position.y + across.y * half * side,
        position.z + outward.z * lift + across.z * half * side,
      );
      normals.push(outward.x, twist * -0.8 + 0.25, outward.z);
    }
    if (i > 0) {
      const a = (i - 1) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(index);
  return geometry;
}

export function tinselTuft() {
  const positions: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 22; i++) {
    const y = 1 - ((i + 0.5) / 22) * 2;
    const r = Math.sqrt(1 - y * y);
    const tip = new THREE.Vector3(
      Math.cos(i * golden) * r,
      y,
      Math.sin(i * golden) * r,
    );
    const side = new THREE.Vector3(tip.z, tip.x, tip.y)
      .cross(tip)
      .normalize()
      .multiplyScalar(0.09);
    positions.push(side.x, side.y, side.z, -side.x, -side.y, -side.z, ...tip);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.computeVertexNormals();
  return geometry;
}
