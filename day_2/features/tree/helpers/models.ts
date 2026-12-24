import * as THREE from "three";

export const modelUrl = (name: string) => `/models/${name}.glb`;

export type Model = {
  root: THREE.Object3D;
  materials: Map<string, THREE.MeshStandardMaterial>;
  part: (name: string) => THREE.Object3D | undefined;
};

export function cloneModel(source: THREE.Object3D, shadows = true): Model {
  const root = source.clone(true);
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const original = node.material as THREE.MeshStandardMaterial;
    let copy = materials.get(original.name);
    if (!copy) {
      copy = original.clone();
      materials.set(original.name, copy);
    }
    node.material = copy;
    node.castShadow = shadows;
    node.receiveShadow = shadows;
  });
  return { root, materials, part: (name) => root.getObjectByName(name) };
}

export function paintModel(model: Model, colors: Record<string, string>) {
  for (const [name, color] of Object.entries(colors)) {
    model.materials.get(name)?.color.set(color);
  }
}

export function glowModel(
  model: Model,
  names: string[],
  color: string,
  intensity: number,
) {
  for (const name of names) {
    const material = model.materials.get(name);
    material?.emissive.set(color);
    if (material) material.emissiveIntensity = intensity;
  }
}

export function paintTree(model: Model, foliage: string, snow: boolean) {
  const color = new THREE.Color(foliage);
  const lightness = Math.max(color.r, color.g, color.b);
  model.materials
    .get("foliage")
    ?.color.copy(color)
    .multiplyScalar(1 + lightness * lightness * 0.9);
  model.materials
    .get("core")
    ?.color.copy(color)
    .multiplyScalar(0.24 + lightness * 0.4);
  const snowMesh = model.part("snow");
  if (snowMesh) snowMesh.visible = snow;
}

export type DecorPart = {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  tinted: boolean;
};

export function decorParts(scene: THREE.Object3D): DecorPart[] {
  const parts: DecorPart[] = [];
  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const source = node.material as THREE.MeshStandardMaterial;
    const material = source.clone();
    parts.push({
      geometry: node.geometry,
      material,
      tinted: source.name === "tint" || source.name === "cloth",
    });
  });
  return parts;
}

export function setVisible(object: THREE.Object3D | undefined, on: boolean) {
  if (object) object.visible = on;
}
