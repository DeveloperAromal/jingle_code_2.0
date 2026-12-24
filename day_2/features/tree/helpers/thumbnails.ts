import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { cloneModel, modelUrl, paintModel, paintTree } from "./models";

const SIZE = 144;

type Studio = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
};

let studio: Studio | null = null;
const loader = new GLTFLoader();
const sources = new Map<string, Promise<THREE.Object3D>>();
const images = new Map<string, string>();

function getStudio() {
  if (studio) return studio;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(SIZE, SIZE, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  generator.dispose();
  const light = new THREE.DirectionalLight("#ffffff", 2);
  light.position.set(-2, 4, 5);
  scene.add(light);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 60);
  studio = { renderer, scene, camera };
  return studio;
}

function loadSource(name: string) {
  let source = sources.get(name);
  if (!source) {
    source = loader.loadAsync(modelUrl(name)).then((gltf) => gltf.scene);
    sources.set(name, source);
  }
  return source;
}

export async function renderThumbnail(name: string, color: string) {
  const key = `${name}|${color}`;
  const known = images.get(key);
  if (known) return known;

  const source = await loadSource(name);
  const { renderer, scene, camera } = getStudio();
  const model = cloneModel(source, false);
  const isTree = name.startsWith("tree-");
  if (isTree) paintTree(model, color, false);
  else paintModel(model, { tint: color, cloth: color });

  const bounds = new THREE.Box3().setFromObject(model.root);
  const center = bounds.getCenter(new THREE.Vector3());
  const extent = bounds.getSize(new THREE.Vector3());
  const reach = Math.max(extent.x, extent.y) * (isTree ? 0.54 : 0.6);
  const distance = reach / Math.tan(THREE.MathUtils.degToRad(12));
  camera.position.set(
    center.x + distance * (isTree ? 0 : 0.2),
    center.y + distance * 0.1,
    center.z + distance,
  );
  camera.lookAt(center);

  scene.add(model.root);
  renderer.render(scene, camera);
  scene.remove(model.root);
  model.materials.forEach((material) => material.dispose());

  const image = renderer.domElement.toDataURL("image/png");
  images.set(key, image);
  return image;
}
