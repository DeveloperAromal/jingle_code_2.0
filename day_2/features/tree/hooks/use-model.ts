import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { modelUrl } from "../helpers/models";

export function useModel(name: string) {
  return useLoader(GLTFLoader, modelUrl(name)).scene;
}

export function useModels(names: string[]) {
  return useLoader(GLTFLoader, names.map(modelUrl));
}
