"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState, type ReactNode } from "react";
import * as THREE from "three";
import { DECOR_KINDS } from "../../constant";
import { useModels } from "../../hooks/use-model";
import { useReducedMotion } from "../../hooks/use-reduced-motion";
import { useTree } from "../../hooks/use-tree";
import { AdaptiveQuality } from "./adaptive-quality";
import { Atmosphere, Snowfall } from "./atmosphere";
import { Bursts } from "./bursts";
import { CameraRig } from "./camera-rig";
import { ChristmasTree } from "./christmas-tree";
import { Gifts, Reindeer, Sign, Snowman } from "./companions";
import { Landscape } from "./landscape";
import { Santa } from "./santa";

const SCENE_MODELS = [
  "cabin",
  "lamp",
  "pine",
  "sign",
  "gift",
  "snowman",
  "reindeer",
  ...DECOR_KINDS.map((kind) => `decor-${kind.id}`),
];

function WhenLoaded({ children }: { children: ReactNode }) {
  const { design } = useTree();
  const [names] = useState(() => [
    ...SCENE_MODELS,
    `tree-${design.tree.style}`,
  ]);
  useModels(names);
  return children;
}

export function TreeCanvas({
  spinning,
  onPhoto,
}: {
  spinning: boolean;
  onPhoto: (image: Blob) => void;
}) {
  const { design, select } = useTree();
  const calm = useReducedMotion();
  const { scene } = design;

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      camera={{ position: [0.5, 2.7, 11.6], fov: 38, near: 0.1, far: 120 }}
      gl={{
        antialias: true,
        toneMapping: THREE.NeutralToneMapping,
        powerPreference: "high-performance",
      }}
      onPointerMissed={() => select(null)}
      className="touch-none"
    >
      <AdaptiveQuality />
      <CameraRig spinning={spinning && !calm} onPhoto={onPhoto} />
      <Atmosphere sky={scene.sky} />
      <Snowfall amount={scene.snowfall} calm={calm} />
      <Bursts />
      <Suspense fallback={null}>
        <WhenLoaded>
          <Landscape />
          <ChristmasTree />
          <Sign message={scene.message} />
          <Gifts count={scene.gifts} />
          {scene.snowman && <Snowman scarf={scene.scarf} hat={scene.hat} />}
          {scene.reindeer && <Reindeer />}
        </WhenLoaded>
      </Suspense>
      <Suspense fallback={null}>
        <Santa />
      </Suspense>
    </Canvas>
  );
}
