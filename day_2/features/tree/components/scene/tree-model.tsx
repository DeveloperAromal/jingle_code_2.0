"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { cloneModel, paintTree } from "../../helpers/models";
import { useModel } from "../../hooks/use-model";
import type { Design } from "../../types";

export function TreeModel({ tree }: { tree: Design["tree"] }) {
  const scene = useModel(`tree-${tree.style}`);
  const model = useMemo(() => cloneModel(scene), [scene]);
  const group = useRef<Group>(null);
  const growth = useRef(0);

  useEffect(() => {
    paintTree(model, tree.foliage, tree.snow);
  }, [model, tree.foliage, tree.snow]);

  useEffect(() => {
    growth.current = 0;
  }, [tree.style]);

  useFrame((_, delta) => {
    if (!group.current || growth.current >= 1) return;
    growth.current = Math.min(1, growth.current + delta * 1.8);
    const x = growth.current - 1;
    const eased = 1 + 2.2 * x * x * x + 1.2 * x * x;
    group.current.scale.set(0.7 + eased * 0.3, eased, 0.7 + eased * 0.3);
  });

  return (
    <group ref={group} scale={[0.7, 0.01, 0.7]}>
      <primitive object={model.root} />
    </group>
  );
}
