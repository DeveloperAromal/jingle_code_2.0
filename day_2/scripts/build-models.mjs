import { mkdirSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  TREE_PROFILES,
  heightAt,
  tierRadius,
  topOf,
} from "../features/tree/helpers/profile.ts";
import { createRandom } from "../features/tree/helpers/random.ts";

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
      this.onloadend?.();
    });
  }
};

const OUT = new URL("../public/models/", import.meta.url);
const { PI, sin, cos } = Math;
const TAU = PI * 2;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

const MATERIALS = {
  tint: ["#ffffff", 0.24, 0.35],
  cloth: ["#ffffff", 0.85, 0],
  gold: ["#e2b65a", 0.28, 0.9],
  white: ["#f6f8f6", 0.6, 0],
  snow: ["#f4f8fa", 0.92, 0],
  coal: ["#1b1f1d", 0.6, 0],
  carrot: ["#e8792b", 0.7, 0],
  twig: ["#5b4030", 0.95, 0],
  ginger: ["#a9642f", 0.85, 0],
  log: ["#6f4a30", 0.9, 0],
  darkwood: ["#3f2a1d", 0.9, 0],
  stone: ["#7c807c", 0.95, 0],
  iron: ["#1f2623", 0.5, 0.6],
  skin: ["#e9b895", 0.75, 0],
  fur: ["#8a5a3a", 0.9, 0],
  cream: ["#e6d3b8", 0.9, 0],
  red: ["#b3231f", 0.75, 0],
  green: ["#2f6b45", 0.85, 0],
  sack: ["#7a5c3c", 0.95, 0],
  foliage: ["#ffffff", 0.8, 0],
};
const EMISSIVE = {
  glow: ["#ffcf7d", "#ffb84d", 2.2],
  nose: ["#ff3b2f", "#ff2417", 1.6],
};

const cache = new Map();
function material(name, extra = {}) {
  const key = name + JSON.stringify(extra);
  if (cache.has(key)) return cache.get(key);
  const made = new THREE.MeshStandardMaterial({ name, ...extra });
  if (EMISSIVE[name]) {
    const [color, emissive, intensity] = EMISSIVE[name];
    made.color.set(color);
    made.emissive.set(emissive);
    made.emissiveIntensity = intensity;
    made.roughness = 0.5;
  } else {
    const [color, roughness, metalness] = MATERIALS[name];
    made.color.set(color);
    made.roughness = roughness;
    made.metalness = metalness;
  }
  cache.set(key, made);
  return made;
}

class Part {
  constructor(name, pivot = [0, 0, 0]) {
    this.name = name;
    this.pivot = pivot;
    this.buckets = new Map();
    this.children = [];
  }
  add(geometry, mat, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1) {
    const s = Array.isArray(scale) ? scale : [scale, scale, scale];
    const matrix = new THREE.Matrix4().compose(
      v3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      v3(...s),
    );
    const copy = geometry.clone().applyMatrix4(matrix);
    for (const key of Object.keys(copy.attributes)) {
      if (key !== "position" && key !== "normal") copy.deleteAttribute(key);
    }
    if (!copy.index) {
      const count = copy.attributes.position.count;
      copy.setIndex([...Array(count).keys()]);
    }
    if (!this.buckets.has(mat)) this.buckets.set(mat, []);
    this.buckets.get(mat).push(copy);
    return this;
  }
  child(part) {
    this.children.push(part);
    return this;
  }
  build() {
    const group = new THREE.Group();
    group.name = this.name;
    group.position.set(...this.pivot);
    for (const [mat, list] of this.buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(list), material(mat));
      mesh.name = `${this.name}_${mat}`;
      group.add(mesh);
    }
    for (const part of this.children) group.add(part.build());
    return group;
  }
}

const sphere = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);
const cylinder = (a, b, h, s = 16, open = false) =>
  new THREE.CylinderGeometry(a, b, h, s, 1, open);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const rounded = (x, y, z, r = 0.04) => new RoundedBoxGeometry(x, y, z, 2, r);
const torus = (r, t, a = 8, b = 28, arc = TAU) =>
  new THREE.TorusGeometry(r, t, a, b, arc);
const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const lathe = (points, segments = 28) =>
  new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
const tube = (points, radius, segments = 24, radial = 8) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points.map((p) => v3(...p))),
    segments,
    radius,
    radial,
  );

function limb(from, to, a, b, segments = 10) {
  const start = v3(...from);
  const end = v3(...to);
  const direction = end.clone().sub(start);
  const geometry = cylinder(b, a, direction.length(), segments);
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(
      v3(0, 1, 0),
      direction.clone().normalize(),
    ),
  );
  geometry.translate(...start.add(end).multiplyScalar(0.5).toArray());
  return geometry;
}

function strip(points, half, across) {
  const positions = [];
  const index = [];
  points.forEach((point, i) => {
    const side = v3(...across).multiplyScalar(half[i]);
    const p = v3(...point);
    positions.push(...p.clone().add(side), ...p.clone().sub(side));
  });
  for (let i = 0; i < points.length - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const front = new THREE.BufferGeometry();
  front.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  front.setIndex(index);
  const back = front.clone();
  back.setIndex([...index].reverse());
  front.computeVertexNormals();
  back.computeVertexNormals();
  return mergeGeometries([front, back]);
}

function facetedStar(outer, inner, depth, points = 5) {
  const ring = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = PI / 2 + (i * PI) / points;
    ring.push([cos(a) * r, sin(a) * r, 0]);
  }
  const positions = [];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    positions.push(0, 0, depth, ...p, ...q);
    positions.push(0, 0, -depth, ...q, ...p);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.computeVertexNormals();
  return geometry;
}

function lumpy(geometry, amount, seed) {
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    const n =
      sin(p.x * 7 + seed) * cos(p.y * 6 - seed) +
      sin(p.z * 8 + seed * 2) * 0.6;
    p.multiplyScalar(1 + n * amount);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function bow(part, mat, center, size, knot = mat) {
  const [cx, cy, cz] = center;
  for (const side of [-1, 1]) {
    const points = [];
    const half = [];
    for (let i = 0; i <= 22; i++) {
      const a = (i / 22) * TAU;
      const reach = (1 - cos(a)) / 2;
      points.push([side * reach * 1.15, reach * 0.2, sin(a) * 0.34 * reach + 0.02]);
      half.push(0.12 + reach * 0.26);
    }
    part.add(strip(points, half, [side * -0.25, 0.97, 0]), mat, [cx, cy, cz], [0, 0, side * 0.22], size);
    const tail = [];
    const tailHalf = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      tail.push([side * (0.08 + t * 0.62), -t * 1.25, 0.08 + sin(t * PI * 1.6) * 0.09]);
      tailHalf.push(0.1 + t * 0.12);
    }
    part.add(strip(tail, tailHalf, [0.92, side * 0.38, 0]), mat, [cx, cy, cz], [0, 0, 0], size);
  }
  part.add(sphere(0.2, 14, 10), knot, [cx, cy, cz + 0.06 * size], [0, 0, 0], [size, size * 1.15, size * 0.8]);
  return part;
}

function hook(part, y = 0) {
  part.add(torus(0.024, 0.006, 6, 16), "gold", [0, y - 0.024, 0]);
  part.add(cylinder(0.034, 0.038, 0.04, 14), "gold", [0, y - 0.064, 0]);
  return part;
}

function ball() {
  const part = hook(new Part("ball"));
  part.add(sphere(0.15, 28, 20), "tint", [0, -0.225, 0]);
  part.add(torus(0.1495, 0.006, 6, 36), "gold", [0, -0.225, 0], [PI / 2, 0, 0]);
  for (const y of [-0.045, 0.045]) {
    part.add(torus(0.1435, 0.0045, 6, 36), "white", [0, -0.225 + y, 0], [PI / 2, 0, 0]);
  }
  return part.build();
}

function finial() {
  const part = hook(new Part("finial"));
  part.add(
    lathe([
      [0.0, -0.56], [0.008, -0.5], [0.022, -0.44], [0.05, -0.38],
      [0.1, -0.31], [0.128, -0.24], [0.122, -0.18], [0.085, -0.12], [0.034, -0.08],
    ]),
    "tint",
  );
  part.add(torus(0.127, 0.006, 6, 32), "gold", [0, -0.235, 0], [PI / 2, 0, 0]);
  part.add(sphere(0.016, 10, 8), "gold", [0, -0.56, 0]);
  return part.build();
}

function bell() {
  const part = new Part("bell");
  part.add(torus(0.026, 0.007, 6, 16), "gold", [0, -0.026, 0]);
  part.add(
    lathe([
      [0.0, -0.05], [0.045, -0.056], [0.078, -0.085], [0.092, -0.14],
      [0.104, -0.21], [0.13, -0.27], [0.168, -0.31], [0.168, -0.322],
      [0.15, -0.318], [0.116, -0.27], [0.09, -0.2], [0.076, -0.12], [0.0, -0.075],
    ].reverse(), 32),
    "tint",
  );
  part.add(torus(0.108, 0.006, 6, 32), "gold", [0, -0.215, 0], [PI / 2, 0, 0]);
  part.add(cylinder(0.006, 0.006, 0.2, 6), "gold", [0, -0.21, 0]);
  part.add(sphere(0.036, 14, 10), "gold", [0, -0.325, 0]);
  return part.build();
}

function star() {
  const part = new Part("star");
  part.add(torus(0.02, 0.006, 6, 14), "gold", [0, -0.02, 0]);
  part.add(facetedStar(0.185, 0.078, 0.058), "tint", [0, -0.215, 0]);
  return part.build();
}

function bowDecor() {
  return bow(new Part("bow"), "cloth", [0, -0.1, 0.02], 0.2).build();
}

function candyCane() {
  const points = [];
  for (let i = 0; i <= 14; i++) {
    const a = PI - (i / 14) * PI * 1.06;
    points.push(v3(-0.075 - cos(a) * -0.075, -0.075 + sin(a) * 0.075, 0));
  }
  const top = points.map((p) => v3(p.x + 0.075, p.y, 0));
  const stem = [];
  for (let i = 10; i >= 1; i--) stem.push(v3(top[0].x, -0.075 - i * 0.038, 0));
  const curve = new THREE.CatmullRomCurve3([...stem, ...top]);
  const segments = 110;
  const radial = 14;
  const geometry = new THREE.TubeGeometry(curve, segments, 0.025, radial);
  const index = [...geometry.index.array];
  const groups = { tint: [], white: [] };
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const phase = ((i / segments) * 9 + j / radial) % 1;
      const start = (i * radial + j) * 6;
      groups[phase < 0.5 ? "tint" : "white"].push(...index.slice(start, start + 6));
    }
  }
  const part = new Part("cane");
  for (const [mat, faces] of Object.entries(groups)) {
    const piece = geometry.clone();
    piece.setIndex(faces);
    part.add(piece, mat);
  }
  part.add(sphere(0.025, 12, 8), "white", curve.getPoint(0).toArray());
  part.add(sphere(0.025, 12, 8), "tint", curve.getPoint(1).toArray());
  return part.build();
}

function snowflake() {
  const part = new Part("snowflake");
  const y = -0.21;
  part.add(torus(0.016, 0.005, 6, 12), "white", [0, -0.012, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + PI / 2;
    const at = (r, off = 0) => [cos(a + off) * r, y + sin(a + off) * r, 0];
    part.add(limb(at(0), at(0.185), 0.012, 0.009, 6), "tint");
    part.add(sphere(0.015, 8, 6), "tint", at(0.188));
    for (const [r, len] of [[0.07, 0.05], [0.115, 0.062]]) {
      for (const side of [-1, 1]) {
        const from = at(r);
        const to = [
          from[0] + cos(a + side * 0.95) * len,
          from[1] + sin(a + side * 0.95) * len,
          0,
        ];
        part.add(limb(from, to, 0.009, 0.006, 6), "tint");
      }
    }
  }
  part.add(cylinder(0.034, 0.034, 0.022, 6), "tint", [0, y, 0], [PI / 2, 0, 0]);
  return part.build();
}

function gingerbread() {
  const part = new Part("gingerbread");
  const flat = [1, 1, 0.42];
  part.add(torus(0.018, 0.005, 6, 14), "white", [0, -0.014, 0]);
  part.add(sphere(0.082, 20, 14), "ginger", [0, -0.1, 0], [0, 0, 0], flat);
  part.add(capsule(0.07, 0.08), "ginger", [0, -0.245, 0], [0, 0, 0], flat);
  for (const side of [-1, 1]) {
    part.add(capsule(0.036, 0.1), "ginger", [side * 0.105, -0.205, 0], [0, 0, side * 1.15], [1, 1, 0.7]);
    part.add(capsule(0.04, 0.09), "ginger", [side * 0.052, -0.36, 0], [0, 0, side * 0.3], [1, 1, 0.68]);
    part.add(torus(0.036, 0.006, 6, 16, PI * 1.1), "white", [side * 0.15, -0.187, 0.012], [0, 0, side > 0 ? -PI / 2 + 0.4 : PI / 2 - 0.5]);
    part.add(torus(0.036, 0.006, 6, 16, PI), "white", [side * 0.066, -0.395, 0.014], [0, 0, PI + side * 0.3]);
    part.add(sphere(0.01, 8, 6), "coal", [side * 0.028, -0.088, 0.034]);
  }
  part.add(torus(0.032, 0.0055, 6, 14, PI * 0.8), "white", [0, -0.108, 0.034], [0, 0, PI * 1.1]);
  for (const y of [-0.2, -0.245, -0.29]) part.add(sphere(0.013, 10, 8), "tint", [0, y, 0.03]);
  part.add(torus(0.052, 0.012, 8, 20), "tint", [0, -0.168, 0], [PI / 2, 0, 0], [1, 0.6, 1]);
  return part.build();
}

function angel() {
  const part = new Part("angel");
  part.add(
    lathe([[0.17, 0], [0.16, 0.02], [0.11, 0.16], [0.07, 0.28], [0.045, 0.35], [0, 0.36]], 24),
    "tint",
  );
  part.add(torus(0.166, 0.009, 6, 30), "gold", [0, 0.01, 0], [PI / 2, 0, 0]);
  part.add(sphere(0.068, 18, 14), "skin", [0, 0.42, 0]);
  part.add(sphere(0.074, 18, 12), "gold", [0, 0.432, -0.014]);
  part.add(torus(0.075, 0.008, 6, 26), "gold", [0, 0.54, 0], [PI / 2 - 0.2, 0, 0]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      part.add(capsule(0.028, 0.16 - i * 0.02), "white", [side * (0.11 + i * 0.022), 0.33 - i * 0.045, -0.05], [0, 0, side * (-0.55 - i * 0.24)], [1, 1, 0.3]);
    }
    part.add(limb([side * 0.05, 0.32, 0.02], [side * 0.02, 0.24, 0.11], 0.026, 0.018), "tint");
  }
  part.add(sphere(0.022, 10, 8), "skin", [0, 0.235, 0.115]);
  return part.build();
}

function snowman() {
  const root = new Part("snowman");
  root.add(lumpy(sphere(0.62, 36, 26), 0.012, 1), "snow", [0, 0.5, 0], [0, 0, 0], [1, 0.92, 1]);
  root.add(lumpy(sphere(0.45, 32, 24), 0.012, 4), "snow", [0, 1.27, 0]);
  for (const [y, z] of [[1.46, 0.41], [1.28, 0.452], [1.09, 0.415]]) {
    root.add(sphere(0.042, 12, 8), "coal", [0, y, z], [0, 0, 0], [1, 1, 0.6]);
  }
  root.add(torus(0.262, 0.078, 12, 30), "cloth", [0, 1.63, 0], [PI / 2, 0, 0], [1, 1, 0.95]);
  root.add(rounded(0.14, 0.46, 0.06, 0.025), "cloth", [0.17, 1.4, 0.37], [-0.22, 0.32, 0.14]);
  root.add(rounded(0.13, 0.34, 0.06, 0.025), "cloth", [0.04, 1.44, 0.41], [-0.2, 0.05, -0.12]);
  for (let i = 0; i < 4; i++) {
    root.add(cylinder(0.008, 0.008, 0.08, 5), "white", [0.155 + i * 0.03, 1.15, 0.43 - i * 0.012]);
  }

  for (const side of [-1, 1]) {
    const arm = new Part(side < 0 ? "arm_left" : "arm_right", [side * 0.38, 1.36, 0.02]);
    const x = (n) => side * n;
    arm.add(limb([0, 0, 0], [x(0.34), 0.1, 0.05], 0.028, 0.022, 8), "twig");
    arm.add(limb([x(0.34), 0.1, 0.05], [x(0.6), 0.3, 0.08], 0.022, 0.014, 8), "twig");
    arm.add(limb([x(0.52), 0.24, 0.07], [x(0.7), 0.25, 0.1], 0.012, 0.007, 6), "twig");
    arm.add(limb([x(0.55), 0.26, 0.07], [x(0.55), 0.42, 0.06], 0.012, 0.007, 6), "twig");
    root.child(arm);
  }

  const head = new Part("head", [0, 1.66, 0]);
  head.add(lumpy(sphere(0.325, 30, 22), 0.01, 7), "snow", [0, 0.26, 0]);
  for (const side of [-1, 1]) {
    head.add(sphere(0.04, 14, 10), "coal", [side * 0.115, 0.34, 0.288], [0, 0, 0], [1, 1.15, 0.6]);
    head.add(sphere(0.011, 8, 6), "white", [side * 0.115 + 0.012, 0.357, 0.315]);
  }
  head.add(new THREE.ConeGeometry(0.052, 0.34, 14), "carrot", [0, 0.27, 0.46], [PI / 2 + 0.08, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const a = -0.62 + (i / 5) * 1.24;
    head.add(sphere(0.019, 8, 6), "coal", [sin(a) * 0.21, 0.185 - cos(a) * 0.055, 0.265 - Math.abs(a) * 0.035]);
  }

  const topHat = new Part("hat_top", [0, 0.5, -0.02]);
  topHat.add(cylinder(0.36, 0.36, 0.035, 32), "coal");
  topHat.add(cylinder(0.25, 0.225, 0.36, 32), "coal", [0, 0.19, 0]);
  topHat.add(cylinder(0.233, 0.231, 0.075, 32), "cloth", [0, 0.06, 0]);
  topHat.add(sphere(0.24, 20, 10), "snow", [0, 0.36, 0], [0, 0, 0], [0.95, 0.16, 0.95]);

  const santaHat = new Part("hat_santa", [0, 0.46, -0.02]);
  santaHat.add(torus(0.245, 0.062, 12, 30), "white", [0, 0.02, 0], [PI / 2, 0, 0]);
  const hatPoints = [[0, 0, 0], [0.02, 0.16, 0], [0.09, 0.3, 0], [0.21, 0.36, 0.02], [0.33, 0.28, 0.04]];
  const hatCurve = new THREE.CatmullRomCurve3(hatPoints.map((p) => v3(...p)));
  const hatTube = new THREE.TubeGeometry(hatCurve, 20, 1, 20);
  const hatPosition = hatTube.attributes.position;
  for (let i = 0; i <= 20; i++) {
    const center = hatCurve.getPointAt(i / 20);
    const r = 0.245 * (1 - (i / 20) * 0.86);
    for (let j = 0; j <= 20; j++) {
      const k = i * 21 + j;
      const p = v3(0, 0, 0).fromBufferAttribute(hatPosition, k).sub(center).multiplyScalar(r).add(center);
      hatPosition.setXYZ(k, p.x, p.y, p.z);
    }
  }
  hatTube.computeVertexNormals();
  santaHat.add(hatTube, "cloth");
  santaHat.add(lumpy(sphere(0.072, 16, 12), 0.05, 2), "white", [0.35, 0.25, 0.045]);

  head.child(topHat).child(santaHat);
  root.child(head);
  return root.build();
}

function gift() {
  const root = new Part("gift");
  root.add(rounded(0.5, 0.4, 0.5, 0.02), "cloth", [0, 0.2, 0]);
  root.add(box(0.09, 0.404, 0.508), "ribbon_", [0, 0.2, 0]);
  root.add(box(0.508, 0.404, 0.09), "ribbon_", [0, 0.2, 0]);
  const lid = new Part("lid", [0, 0.4, 0]);
  lid.add(rounded(0.55, 0.11, 0.55, 0.02), "cloth", [0, 0.03, 0]);
  lid.add(box(0.092, 0.114, 0.557), "ribbon_", [0, 0.031, 0]);
  lid.add(box(0.557, 0.114, 0.092), "ribbon_", [0, 0.031, 0]);
  const loop = new Part("temporary");
  bow(loop, "ribbon_", [0, 0, 0], 0.17);
  for (const [mat, list] of loop.buckets) {
    for (const geometry of list) lid.add(geometry, mat, [0, 0.13, 0], [-0.75, 0.5, 0]);
  }
  root.child(lid);
  return root.build();
}
MATERIALS.ribbon_ = ["#f3efe2", 0.4, 0.15];

function cabin() {
  const root = new Part("cabin");
  const [w, d, r, rows] = [3.2, 2.5, 0.13, 8];
  for (let i = 0; i < rows; i++) {
    const y = 0.12 + i * r * 1.86;
    for (const z of [-d / 2, d / 2]) root.add(cylinder(r, r, w + 0.4, 10), "log", [0, y, z], [0, 0, PI / 2]);
    for (const x of [-w / 2, w / 2]) root.add(cylinder(r, r, d + 0.4, 10), "log", [x, y + r * 0.9, 0], [PI / 2, 0, 0]);
  }
  const wall = 0.12 + rows * r * 1.86;
  const rise = 1.3;
  for (const x of [-w / 2, w / 2]) {
    for (let i = 0; i < 5; i++) {
      const width = (d + 0.2) * (1 - (i + 0.35) / 5.4);
      root.add(cylinder(r, r, width, 10), "log", [x, wall + i * r * 1.86, 0], [PI / 2, 0, 0]);
    }
  }
  const slope = Math.atan2(rise, d / 2 + 0.1);
  const length = Math.hypot(rise, d / 2 + 0.1) + 0.42;
  for (const side of [-1, 1]) {
    const z = side * (d / 4 + 0.12);
    const y = wall + rise / 2 - 0.02;
    root.add(box(w + 0.85, 0.1, length), "darkwood", [0, y, z], [side * slope, 0, 0]);
    root.add(rounded(w + 0.98, 0.24, length + 0.08, 0.11), "snow", [0, y + 0.17, z + side * 0.05], [side * slope, 0, 0]);
  }
  root.add(rounded(w + 0.9, 0.24, 0.42, 0.11), "snow", [0, wall + rise + 0.24, 0]);

  root.add(box(0.44, 1.55, 0.44), "stone", [0.95, wall + 1.05, -0.5]);
  root.add(box(0.54, 0.12, 0.54), "stone", [0.95, wall + 1.82, -0.5]);
  root.add(rounded(0.56, 0.13, 0.56, 0.06), "snow", [0.95, wall + 1.92, -0.5]);

  const front = d / 2 + 0.1;
  root.add(box(0.8, 1.42, 0.12), "darkwood", [0, 0.74, front]);
  root.add(box(0.64, 1.28, 0.14), "green", [0, 0.7, front + 0.02]);
  root.add(sphere(0.035, 10, 8), "gold", [0.24, 0.68, front + 0.11]);
  root.add(torus(0.17, 0.055, 8, 22), "darkwood", [0, 1, front + 0.12]);
  root.add(torus(0.17, 0.05, 8, 22), "green", [0, 1, front + 0.14]);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    root.add(sphere(0.024, 8, 6), "red", [cos(a) * 0.17, 1 + sin(a) * 0.17, front + 0.19]);
  }
  for (const x of [-1.02, 1.02]) {
    root.add(box(0.72, 0.72, 0.1), "darkwood", [x, 1.02, front]);
    root.add(box(0.58, 0.58, 0.12), "glow", [x, 1.02, front + 0.02]);
    root.add(box(0.05, 0.6, 0.15), "darkwood", [x, 1.02, front + 0.02]);
    root.add(box(0.6, 0.05, 0.15), "darkwood", [x, 1.02, front + 0.02]);
    root.add(rounded(0.82, 0.1, 0.22, 0.045), "snow", [x, 0.66, front + 0.1]);
  }
  for (const side of [-1, 1]) {
    root.add(box(0.12, 0.6, 0.6), "darkwood", [side * (w / 2 + 0.1), 1.02, 0]);
    root.add(box(0.14, 0.48, 0.48), "glow", [side * (w / 2 + 0.11), 1.02, 0]);
    root.add(box(0.17, 0.5, 0.05), "darkwood", [side * (w / 2 + 0.11), 1.02, 0]);
  }
  root.add(rounded(1.3, 0.14, 0.7, 0.05), "stone", [0, 0.05, front + 0.38]);
  return root.build();
}

function lamp() {
  const root = new Part("lamp");
  root.add(cylinder(0.14, 0.17, 0.16, 12), "iron", [0, 0.08, 0]);
  root.add(cylinder(0.042, 0.06, 2.05, 12), "iron", [0, 1.15, 0]);
  for (const y of [0.3, 1.2, 2.1]) root.add(torus(0.058, 0.018, 8, 18), "iron", [0, y, 0], [PI / 2, 0, 0]);
  root.add(cylinder(0.15, 0.1, 0.06, 6), "iron", [0, 2.2, 0]);
  root.add(cylinder(0.17, 0.12, 0.34, 6), "glow", [0, 2.4, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    root.add(limb([sin(a) * 0.125, 2.23, cos(a) * 0.125], [sin(a) * 0.178, 2.57, cos(a) * 0.178], 0.012, 0.012, 5), "iron");
  }
  root.add(cylinder(0.05, 0.23, 0.17, 6), "iron", [0, 2.65, 0]);
  root.add(sphere(0.21, 16, 8), "snow", [0, 2.68, 0], [0, 0, 0], [1, 0.42, 1]);
  root.add(sphere(0.035, 10, 8), "iron", [0, 2.8, 0]);
  bow(root, "red", [0, 1.98, 0.08], 0.17);
  return root.build();
}

function reindeer() {
  const root = new Part("reindeer");
  root.add(capsule(0.23, 0.55), "fur", [0, 0.95, -0.05], [PI / 2, 0, 0], [0.95, 1, 1.05]);
  root.add(sphere(0.2, 16, 12), "cream", [0, 0.87, 0.24], [0, 0, 0], [0.86, 0.95, 0.95]);
  root.add(sphere(0.09, 12, 10), "cream", [0, 1.09, -0.54], [0.5, 0, 0], [0.7, 1.2, 0.8]);
  root.add(limb([0, 1, 0.26], [0, 1.47, 0.52], 0.17, 0.105, 14), "fur");
  root.add(torus(0.142, 0.036, 8, 22), "red", [0, 1.21, 0.38], [PI / 2 - 0.5, 0, 0]);
  root.add(sphere(0.034, 10, 8), "gold", [0, 1.09, 0.51]);
  root.add(sphere(0.155, 18, 14), "fur", [0, 1.54, 0.57], [0, 0, 0], [0.86, 0.95, 1.1]);
  root.add(capsule(0.082, 0.12), "cream", [0, 1.49, 0.74], [PI / 2 + 0.12, 0, 0]);
  root.add(sphere(0.05, 14, 10), "nose", [0, 1.525, 0.875]);
  for (const side of [-1, 1]) {
    root.add(sphere(0.022, 10, 8), "coal", [side * 0.105, 1.585, 0.665]);
    root.add(sphere(0.07, 10, 8), "fur", [side * 0.185, 1.6, 0.49], [0, 0, side * -0.5], [1.35, 0.55, 0.5]);
    const x = (n) => side * n;
    root.add(tube([[x(0.06), 1.66, 0.53], [x(0.16), 1.84, 0.47], [x(0.3), 1.97, 0.45], [x(0.33), 2.19, 0.52]], 0.021, 14, 7), "cream");
    root.add(limb([x(0.17), 1.85, 0.47], [x(0.15), 2.04, 0.57], 0.017, 0.009, 6), "cream");
    root.add(limb([x(0.29), 1.96, 0.45], [x(0.43), 2.07, 0.47], 0.016, 0.008, 6), "cream");
    root.add(limb([x(0.32), 2.08, 0.48], [x(0.24), 2.2, 0.49], 0.014, 0.007, 6), "cream");
    for (const [front, z] of [["front", 0.24], ["back", -0.34]]) {
      const leg = new Part(`leg_${front}_${side < 0 ? "left" : "right"}`, [side * 0.12, 0.86, z]);
      leg.add(limb([0, 0, 0], [0, -0.42, 0.02], 0.082, 0.05, 10), "fur");
      leg.add(limb([0, -0.42, 0.02], [0, -0.77, 0], 0.046, 0.038, 10), "fur");
      leg.add(cylinder(0.044, 0.056, 0.1, 10), "coal", [0, -0.81, 0]);
      root.child(leg);
    }
  }
  return root.build();
}

function sleigh() {
  const root = new Part("sleigh");
  const shape = new THREE.Shape();
  shape.moveTo(-0.95, 0.35);
  shape.lineTo(0.55, 0.35);
  shape.bezierCurveTo(0.95, 0.38, 1.05, 0.75, 0.98, 1.05);
  shape.bezierCurveTo(0.72, 0.98, 0.72, 0.78, 0.4, 0.76);
  shape.lineTo(-0.3, 0.76);
  shape.bezierCurveTo(-0.6, 0.8, -0.62, 1.2, -1.02, 1.32);
  shape.bezierCurveTo(-1.16, 0.95, -1.12, 0.6, -0.95, 0.35);
  const body = new THREE.ExtrudeGeometry(shape, { depth: 0.86, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 10 });
  body.translate(0, 0, -0.43);
  root.add(body, "red");
  for (const z of [-0.47, 0.47]) {
    root.add(tube([[-1.02, 1.34, z], [-0.62, 1.12, z], [-0.32, 0.79, z], [0.4, 0.79, z], [0.75, 0.9, z], [0.98, 1.08, z]], 0.026, 36, 7), "gold");
    root.add(tube([[-1.25, 0.08, z], [-0.6, 0.05, z], [0.6, 0.05, z], [1.15, 0.12, z], [1.42, 0.42, z], [1.25, 0.66, z], [1.1, 0.5, z]], 0.032, 48, 8), "gold");
    for (const x of [-0.7, 0.1, 0.7]) root.add(limb([x, 0.05, z], [x * 0.92, 0.4, z * 0.88], 0.022, 0.022, 7), "gold");
  }
  root.add(lumpy(sphere(0.5, 18, 14), 0.03, 3), "sack", [-0.6, 1.24, 0], [0, 0, 0], [0.8, 1, 0.84]);
  root.add(rounded(0.26, 0.26, 0.26, 0.02), "green", [-0.55, 1.75, 0.14], [0.3, 0.5, 0.2]);
  root.add(rounded(0.2, 0.28, 0.2, 0.02), "white", [-0.7, 1.74, -0.16], [0.1, 0.2, -0.3]);

  root.add(sphere(0.34, 20, 16), "red", [0.12, 1.06, 0], [0, 0, 0], [0.9, 1.12, 1]);
  root.add(torus(0.325, 0.04, 8, 26), "coal", [0.12, 0.98, 0], [PI / 2, 0, 0], [0.92, 1, 1]);
  root.add(sphere(0.18, 18, 14), "skin", [0.16, 1.52, 0]);
  root.add(lumpy(sphere(0.18, 18, 14), 0.05, 5), "white", [0.24, 1.41, 0], [0, 0, 0], [0.75, 1.1, 1]);
  root.add(sphere(0.032, 10, 8), "carrot", [0.345, 1.53, 0]);
  root.add(torus(0.165, 0.042, 10, 24), "white", [0.14, 1.62, 0], [PI / 2, -0.1, 0]);
  root.add(new THREE.ConeGeometry(0.16, 0.36, 18), "red", [0.07, 1.78, 0], [0, 0, 0.35]);
  root.add(sphere(0.055, 12, 8), "white", [-0.01, 1.95, 0]);
  for (const side of [-1, 1]) {
    root.add(sphere(0.018, 8, 6), "coal", [0.32, 1.575, side * 0.062]);
    root.add(limb([0.14, 1.24, side * 0.27], [0.5, 1.14, side * 0.18], 0.09, 0.075, 10), "red");
    root.add(sphere(0.08, 12, 8), "coal", [0.55, 1.13, side * 0.17]);
  }
  return root.build();
}

function sign() {
  const root = new Part("sign");
  for (const x of [-0.62, 0.62]) root.add(cylinder(0.055, 0.065, 1.2, 9), "darkwood", [x, 0.6, -0.03]);
  for (let i = 0; i < 3; i++) {
    root.add(rounded(1.72 + (i % 2) * 0.07, 0.215, 0.08, 0.025), "log", [(i - 1) * 0.015, 0.6 + i * 0.225, 0.04]);
  }
  root.add(rounded(1.84, 0.13, 0.2, 0.06), "snow", [0, 1.2, 0.03]);
  for (const x of [-0.62, 0.62]) {
    root.add(sphere(0.1, 12, 8), "snow", [x, 1.24, 0], [0, 0, 0], [1, 0.6, 1]);
    for (let i = 0; i < 3; i++) root.add(sphere(0.016, 8, 6), "coal", [x, 0.6 + i * 0.225, 0.086]);
  }
  root.add(lumpy(sphere(0.5, 18, 10), 0.03, 6), "snow", [-0.55, 0, 0], [0, 0, 0], [0.75, 0.3, 0.6]);
  root.add(lumpy(sphere(0.5, 18, 10), 0.03, 8), "snow", [0.6, 0, 0], [0, 0, 0], [0.65, 0.26, 0.55]);
  return root.build();
}

function jaggedCone(radius, height, segments, wobble, random) {
  const positions = [];
  const ring = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TAU;
    const r = radius * (i % 2 ? 1 - wobble : 1) * (0.95 + random() * 0.1);
    ring.push([cos(a) * r, i % 2 ? height * 0.07 : 0, sin(a) * r]);
  }
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % segments];
    positions.push(0, height, 0, ...q, ...p);
    positions.push(0, height * 0.16, 0, ...p, ...q);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function backdropPine() {
  const random = createRandom(91);
  const root = new Part("pine");
  root.add(cylinder(0.1, 0.14, 0.6, 7), "darkwood", [0, 0.3, 0]);
  for (let i = 0; i < 5; i++) {
    const radius = 1.05 * (1 - i * 0.17);
    root.add(jaggedCone(radius, 1.15 - i * 0.07, 16, 0.2, random), "foliage", [0, 0.42 + i * 0.6, 0], [0, i, 0]);
    root.add(jaggedCone(radius * 0.72, 0.84 - i * 0.05, 16, 0.34, random), "snow", [0, 0.79 + i * 0.6, 0], [0, i, 0]);
  }
  return root.build();
}

function paperTree(profile) {
  const root = new Part("tree");
  root.add(cylinder(0.09, 0.13, profile.base + 0.5, 12), "log", [0, (profile.base + 0.5) / 2, 0]);
  const step = profile.height / profile.tiers;
  for (let i = 0; i < profile.tiers; i++) {
    const radius = tierRadius(profile, i / profile.tiers + 0.001);
    const height = i === profile.tiers - 1 ? step : step * 1.75;
    const positions = [];
    const pleats = 44;
    for (let j = 0; j < pleats; j++) {
      const point = (k) => {
        const a = (k / pleats) * TAU + i * 0.2;
        const r = radius * (k % 2 ? 0.87 : 1);
        return [cos(a) * r, k % 2 ? 0.05 : 0, sin(a) * r];
      };
      positions.push(0, height, 0, ...point(j + 1), ...point(j));
      positions.push(0, 0.16, 0, ...point(j), ...point(j + 1));
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    root.add(geometry, "foliage", [0, heightAt(profile, i / profile.tiers), 0]);
  }
  return root.build();
}

function sprigGeometry() {
  const positions = [];
  const normals = [];
  const colors = [];
  const index = [];
  const random = createRandom(7);

  const needle = (origin, direction, length, width, shade) => {
    const side = v3(0, 1, 0).cross(direction).normalize().multiplyScalar(width);
    if (random() > 0.5) side.applyAxisAngle(direction, 0.9);
    const tip = origin.clone().addScaledVector(direction, length);
    const normal = direction.clone().multiplyScalar(0.35).add(v3(0, 1, 0)).normalize();
    const start = positions.length / 3;
    for (const [p, c] of [[origin.clone().add(side), shade * 0.55], [origin.clone().sub(side), shade * 0.55], [tip, shade]]) {
      positions.push(p.x, p.y, p.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(c, c, c);
    }
    index.push(start, start + 1, start + 2, start, start + 2, start + 1);
  };

  const twig = (origin, heading, length, count, size) => {
    const at = (t) =>
      origin
        .clone()
        .addScaledVector(heading, length * t)
        .add(v3(0, (0.1 * t - 0.2 * t * t) * length, 0));
    const lateral = v3(0, 1, 0).cross(heading).normalize();
    for (let i = 0; i < count; i++) {
      const t = 0.1 + (i / count) * 0.9;
      const spread = [-1, 1, -0.55, 0.55, 0][i % 5];
      const direction = heading
        .clone()
        .multiplyScalar(0.62)
        .addScaledVector(lateral, spread * (0.85 + random() * 0.25))
        .add(v3(0, Math.abs(spread) < 0.9 ? 0.5 : 0.08 - random() * 0.2, 0))
        .normalize();
      needle(at(t), direction, size * (1.05 - t * 0.35) * (0.85 + random() * 0.3), 0.017, 0.72 + t * 0.28);
    }
    needle(at(0.98), heading.clone(), size * 0.9, 0.018, 1);
  };

  twig(v3(0, 0, 0), v3(1, 0, 0), 0.94, 40, 0.2);
  for (const [x, side, length, count] of [[0.2, 1, 0.42, 13], [0.28, -1, 0.42, 13], [0.46, 1, 0.33, 10], [0.54, -1, 0.31, 10]]) {
    twig(v3(x, 0.02, 0), v3(0.68, 0, side * 0.73).normalize(), length, count, 0.15);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  return geometry;
}

function snowClump() {
  const geometry = lumpy(new THREE.SphereGeometry(0.5, 9, 6), 0.09, 3);
  geometry.scale(0.78, 0.13, 0.34);
  geometry.translate(0.6, 0.035, 0);
  geometry.deleteAttribute("uv");
  geometry.computeVertexNormals();
  return geometry;
}

function needleTree(profile, seed) {
  const random = createRandom(seed);
  const root = new THREE.Group();
  root.name = "tree";
  const sprigs = [];
  const golden = PI * (3 - Math.sqrt(5));

  const push = (tip, heading, length, shade) => {
    const x = heading.clone().normalize();
    const reference = Math.abs(x.y) > 0.92 ? v3(random() - 0.5, 0, random() - 0.5).normalize() : v3(0, 1, 0);
    const z = x.clone().cross(reference).normalize();
    const y = z.clone().cross(x).normalize();
    const matrix = new THREE.Matrix4().makeBasis(x, y, z);
    matrix.multiply(new THREE.Matrix4().makeRotationX((random() - 0.5) * 0.5));
    matrix.scale(v3(length, length * 1.05, length));
    matrix.setPosition(tip.clone().addScaledVector(x, -length * 0.96));
    sprigs.push({ matrix, shade, flat: Math.abs(x.y) < 0.6 });
  };

  for (let i = 0; i < profile.sprigs; i++) {
    const u = (i + 0.5) / profile.sprigs;
    const raw = 1 - Math.pow(1 - u, 0.56);
    const tier = Math.floor(raw * profile.tiers);
    const inside = raw * profile.tiers - tier;
    const t = Math.min(0.985, (tier + Math.pow(inside, 1 + profile.scallop * 2)) / profile.tiers);
    const angle = i * golden + (random() - 0.5) * 0.3;
    const depth = random() < 0.24 ? 0.76 : 0.94 + random() * 0.1;
    const radius = tierRadius(profile, t) * depth;
    const lift = Math.max(0, (t - 0.8) / 0.2);
    const pitch = -profile.droop * (0.7 + random() * 0.6) + lift * lift * 1.25;
    const turn = angle + (random() - 0.5) * 0.45;
    const heading = v3(cos(turn) * cos(pitch), sin(pitch), sin(turn) * cos(pitch));
    const length = Math.max(0.24, Math.min(profile.sprigLength, radius * 0.85 + 0.14)) * (0.9 + random() * 0.2);
    const tip = v3(cos(angle) * radius, heightAt(profile, t), sin(angle) * radius);
    push(tip, heading, length, (0.68 + random() * 0.34) * (depth < 0.9 ? 0.66 : 1) * (0.86 + t * 0.18));
  }
  for (let i = 0; i < 12; i++) {
    const a = i * golden;
    const spread = 0.28 + (i % 3) * 0.2;
    const heading = v3(cos(a) * spread, 1, sin(a) * spread);
    const tip = v3(cos(a) * spread * 0.2, topOf(profile) - (i % 3) * 0.07 - 0.02, sin(a) * spread * 0.2);
    push(tip, heading, 0.34, 0.95 + random() * 0.1);
  }

  const needles = new THREE.InstancedMesh(sprigGeometry(), material("foliage", { vertexColors: true }), sprigs.length);
  needles.name = "needles";
  sprigs.forEach(({ matrix, shade }, i) => {
    needles.setMatrixAt(i, matrix);
    needles.setColorAt(i, new THREE.Color(shade, shade, shade));
  });

  const snowy = sprigs.filter((s, i) => s.flat && s.shade > 0.62 && i % 2 === 0);
  const snow = new THREE.InstancedMesh(snowClump(), material("snow"), snowy.length);
  snow.name = "snow";
  snowy.forEach(({ matrix }, i) => {
    const size = 0.55 + random() * 0.45;
    snow.setMatrixAt(i, matrix.clone().multiply(new THREE.Matrix4().makeScale(size, size * 1.1, size)));
  });

  const points = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    points.push(new THREE.Vector2(tierRadius(profile, t) * 0.62, heightAt(profile, t * 0.97) - 0.02));
  }
  points.unshift(new THREE.Vector2(0.001, profile.base + 0.12));
  const coreGeometry = new THREE.LatheGeometry(points, 20);
  coreGeometry.deleteAttribute("uv");
  const core = new THREE.Mesh(coreGeometry, new THREE.MeshStandardMaterial({ name: "core", color: "#ffffff", roughness: 1 }));
  core.name = "core";

  const trunkGeometry = cylinder(0.1, 0.17, profile.base + 0.6, 12);
  trunkGeometry.translate(0, (profile.base + 0.6) / 2, 0);
  trunkGeometry.deleteAttribute("uv");
  const trunk = new THREE.Mesh(trunkGeometry, material("log"));
  trunk.name = "trunk";

  root.add(needles, snow, core, trunk);
  return root;
}

const models = {
  "decor-ball": ball,
  "decor-finial": finial,
  "decor-bell": bell,
  "decor-star": star,
  "decor-bow": bowDecor,
  "decor-cane": candyCane,
  "decor-snowflake": snowflake,
  "decor-gingerbread": gingerbread,
  "topper-angel": angel,
  snowman,
  gift,
  cabin,
  lamp,
  reindeer,
  sleigh,
  sign,
  pine: backdropPine,
  "tree-fir": () => needleTree(TREE_PROFILES.fir, 11),
  "tree-spruce": () => needleTree(TREE_PROFILES.spruce, 23),
  "tree-alpine": () => needleTree(TREE_PROFILES.alpine, 37),
  "tree-bushy": () => needleTree(TREE_PROFILES.bushy, 53),
  "tree-paper": () => paperTree(TREE_PROFILES.paper),
};

mkdirSync(OUT, { recursive: true });
const exporter = new GLTFExporter();
for (const [name, create] of Object.entries(models)) {
  const buffer = await exporter.parseAsync(create(), { binary: true });
  writeFileSync(new URL(`${name}.glb`, OUT), Buffer.from(buffer));
  console.log(`${name}.glb ${(buffer.byteLength / 1024).toFixed(0)} KB`);
}
