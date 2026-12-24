"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { cloneModel, glowModel, paintModel, setVisible } from "../../helpers/models";
import { topOf, type TreeProfile } from "../../helpers/profile";
import { useModel } from "../../hooks/use-model";
import { glowTexture } from "../../helpers/textures";
import type { Design, TopperKind } from "../../types";

const TOPPER_MODELS: Record<
  Exclude<TopperKind, "none">,
  { model: string; scale: number; sink: number }
> = {
  star: { model: "decor-star", scale: 2.3, sink: 0.16 },
  angel: { model: "topper-angel", scale: 1.35, sink: 0.14 },
  snowflake: { model: "decor-snowflake", scale: 2, sink: 0.12 },
  bow: { model: "decor-bow", scale: 2.1, sink: 0.42 },
};

type TopperProps = {
  kind: Exclude<TopperKind, "none">;
  color: string;
  profile: TreeProfile;
  lit: boolean;
  shake: RefObject<number>;
};

export function Topper({ kind, color, profile, lit, shake }: TopperProps) {
  const { model: name, scale, sink } = TOPPER_MODELS[kind];
  const scene = useModel(name);
  const group = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Sprite>(null);

  const { model, lift, middle } = useMemo(() => {
    const copy = cloneModel(scene);
    setVisible(copy.part("star_gold"), false);
    setVisible(copy.part("snowflake_white"), false);
    const bounds = new THREE.Box3().setFromObject(copy.root);
    return {
      model: copy,
      lift: -bounds.min.y,
      middle: (bounds.max.y - bounds.min.y) / 2,
    };
  }, [scene]);

  useEffect(() => {
    paintModel(model, { tint: color, cloth: color });
    glowModel(model, ["tint", "cloth"], color, lit ? 0.4 : 0);
  }, [model, color, lit]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (group.current) {
      const energy = shake.current ?? 0;
      group.current.rotation.set(0, Math.sin(time * 0.5) * 0.3, Math.sin(time * 10) * energy * 0.4);
    }
    if (halo.current) {
      halo.current.material.opacity = lit ? 0.5 + Math.sin(time * 2) * 0.1 : 0;
    }
  });

  return (
    <group ref={group} position={[0, topOf(profile) - sink, 0]} scale={scale}>
      <primitive object={model.root} position={[0, lift, 0]} />
      <sprite ref={halo} position={[0, middle, 0]} scale={0.95} raycast={() => null}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffd58a"
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}
