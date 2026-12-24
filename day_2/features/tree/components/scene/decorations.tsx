"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { DECOR_KINDS, MAX_DECORATIONS } from "../../constant";
import { decorParts } from "../../helpers/models";
import { decorationPosition } from "../../helpers/placement";
import type { TreeProfile } from "../../helpers/profile";
import { useModel } from "../../hooks/use-model";
import { useTree } from "../../hooks/use-tree";
import type { Brush, Decoration, DecorKind } from "../../types";

export type DragState = {
  id: string;
  height: number;
  angle: number;
  moved: boolean;
} | null;

export type GhostState = { height: number; angle: number } | null;

type LayerProps = {
  kind: DecorKind;
  items: Decoration[];
  profile: TreeProfile;
  selectedId: string | null;
  shake: RefObject<number>;
  drag: RefObject<DragState>;
  onGrab: (item: Decoration) => void;
  onHover: (hovering: boolean) => void;
};

const helper = new THREE.Object3D();
const tint = new THREE.Color();

function hash(text: string) {
  let value = 0;
  for (let i = 0; i < text.length; i++) {
    value = (value * 31 + text.charCodeAt(i)) % 9973;
  }
  return value / 9973;
}

function DecorationLayer({
  kind,
  items,
  profile,
  selectedId,
  shake,
  drag,
  onGrab,
  onHover,
}: LayerProps) {
  const scene = useModel(`decor-${kind}`);
  const parts = useMemo(() => decorParts(scene), [scene]);
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]);
  const born = useRef(new Map<string, number>());
  const painted = useRef<Decoration[] | null>(null);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const births = born.current;
    const repaint = painted.current !== items;

    items.forEach((item, i) => {
      if (!births.has(item.id)) births.set(item.id, time + (i % 24) * 0.02);
      const age = Math.max(0, time - (births.get(item.id) ?? 0));
      const p = Math.min(1, age / 0.5) - 1;
      const pop = 1 + 2.4 * p * p * p + 1.4 * p * p;
      const phase = hash(item.id) * 20;
      const held = drag.current?.id === item.id ? drag.current : item;
      const energy = shake.current ?? 0;
      const settle = Math.exp(-age * 2.6) * Math.sin(age * 11) * 0.35;

      helper.position.set(
        ...decorationPosition(profile, held.height, held.angle),
      );
      helper.rotation.set(
        Math.sin(time * 1.1 + phase) * 0.03 + Math.sin(time * 9 + phase) * energy * 0.4,
        held.angle + Math.sin(time * 0.7 + phase) * 0.16,
        Math.sin(time * 1.4 + phase) * 0.045 + Math.sin(time * 11 + phase) * energy * 0.65 + settle,
        "YXZ",
      );
      const chosen = item.id === selectedId ? 1.12 + Math.sin(time * 5) * 0.05 : 1;
      helper.scale.setScalar(Math.max(0.001, pop * chosen));
      helper.updateMatrix();
      for (const mesh of meshes.current) mesh?.setMatrixAt(i, helper.matrix);
      if (repaint) {
        tint.set(item.color);
        meshes.current.forEach((mesh, index) => {
          if (parts[index]?.tinted) mesh?.setColorAt(i, tint);
        });
      }
    });

    for (const mesh of meshes.current) {
      if (!mesh) continue;
      mesh.count = items.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (repaint) {
        mesh.boundingSphere = null;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
    painted.current = items;
  });

  const grab = (event: ThreeEvent<PointerEvent>) => {
    const item = items[event.instanceId ?? -1];
    if (!item || event.button !== 0) return;
    event.stopPropagation();
    onGrab(item);
  };

  return parts.map((part, index) => (
    <instancedMesh
      key={part.geometry.uuid}
      ref={(mesh) => {
        meshes.current[index] = mesh;
        painted.current = null;
      }}
      args={[part.geometry, part.material, MAX_DECORATIONS]}
      count={0}
      castShadow
      frustumCulled={false}
      onPointerDown={grab}
      onClick={(event) => event.stopPropagation()}
      onPointerOver={() => onHover(true)}
      onPointerOut={() => onHover(false)}
    />
  ));
}

export function Decorations({
  profile,
  shake,
  drag,
  onGrab,
  onHover,
}: Omit<LayerProps, "kind" | "items" | "selectedId">) {
  const { design, selected } = useTree();
  const groups = useMemo(
    () =>
      DECOR_KINDS.map(({ id }) => ({
        kind: id,
        items: design.decorations.filter((item) => item.kind === id),
      })).filter((group) => group.items.length > 0),
    [design.decorations],
  );

  return groups.map((group) => (
    <DecorationLayer
      key={group.kind}
      {...group}
      profile={profile}
      selectedId={selected?.id ?? null}
      shake={shake}
      drag={drag}
      onGrab={onGrab}
      onHover={onHover}
    />
  ));
}

export function GhostDecoration({
  brush,
  profile,
  ghost,
}: {
  brush: Brush;
  profile: TreeProfile;
  ghost: RefObject<GhostState>;
}) {
  const scene = useModel(`decor-${brush.kind}`);
  const group = useRef<THREE.Group>(null);
  const parts = useMemo(
    () =>
      decorParts(scene).map((part) => {
        part.material.transparent = true;
        part.material.opacity = 0.62;
        if (part.tinted) part.material.color.set(brush.color);
        return part;
      }),
    [scene, brush.color],
  );

  useEffect(
    () => () => parts.forEach((part) => part.material.dispose()),
    [parts],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.visible = Boolean(ghost.current);
    if (!ghost.current) return;
    const { height, angle } = ghost.current;
    group.current.position.set(...decorationPosition(profile, height, angle));
    group.current.rotation.set(0, angle, Math.sin(clock.elapsedTime * 3) * 0.08, "YXZ");
  });

  return (
    <group ref={group} visible={false}>
      {parts.map((part) => (
        <mesh
          key={part.geometry.uuid}
          geometry={part.geometry}
          material={part.material}
          raycast={() => null}
        />
      ))}
    </group>
  );
}
