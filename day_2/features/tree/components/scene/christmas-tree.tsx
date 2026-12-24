"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { pointToPlacement, surfaceRadius } from "../../helpers/placement";
import { heightAt, topOf, TREE_PROFILES } from "../../helpers/profile";
import { listen, send } from "../../helpers/scene-bus";
import { playBell, playHang, playShake } from "../../helpers/sound";
import { useTree } from "../../hooks/use-tree";
import type { Decoration } from "../../types";
import {
  Decorations,
  GhostDecoration,
  type DragState,
  type GhostState,
} from "./decorations";
import { Garland } from "./garland";
import { StringLights } from "./string-lights";
import { Topper } from "./topper";
import { TreeModel } from "./tree-model";

export function ChristmasTree() {
  const { design, brush, selected, hang, move, select } = useTree();
  const { tree, topper, garland, lights } = design;
  const profile = TREE_PROFILES[tree.style];
  const group = useRef<THREE.Group>(null);
  const shake = useRef(0);
  const drag = useRef<DragState>(null);
  const ghost = useRef<GhostState>(null);
  const hovering = useRef(false);
  const pressedDecoration = useRef(false);

  const envelope = useMemo(() => {
    const points = [new THREE.Vector2(0.001, heightAt(profile, 0))];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      points.push(
        new THREE.Vector2(surfaceRadius(profile, t), heightAt(profile, t)),
      );
    }
    points.push(new THREE.Vector2(0.001, topOf(profile) + 0.02));
    return new THREE.LatheGeometry(points, 40);
  }, [profile]);

  useEffect(() => () => envelope.dispose(), [envelope]);

  useEffect(
    () =>
      listen("shake", () => {
        shake.current = 1;
        playShake();
        send("burst", {
          origin: [0, 2.4, 0],
          spread: [1.5, 1.8, 1.5],
          colors: ["#ffffff", "#e8f2f6"],
          count: 220,
          power: 0.9,
          gravity: 2.2,
        });
      }),
    [],
  );

  useEffect(() => {
    const release = () => {
      const held = drag.current;
      if (!held) return;
      if (held.moved) move(held.id, held.height, held.angle);
      drag.current = null;
      document.body.style.cursor = "";
      window.setTimeout(() => send("lock", false), 0);
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [move]);

  const handleGrab = useCallback(
    (item: Decoration) => {
      drag.current = {
        id: item.id,
        height: item.height,
        angle: item.angle,
        moved: false,
      };
      ghost.current = null;
      pressedDecoration.current = true;
      document.body.style.cursor = "grabbing";
      send("lock", true);
      select(item.id);
      if (item.kind === "bell") playBell();
    },
    [select],
  );

  const handleHover = useCallback((value: boolean) => {
    hovering.current = value;
    if (value) ghost.current = null;
    if (!drag.current) document.body.style.cursor = value ? "grab" : "";
  }, []);

  useFrame(({ clock }, delta) => {
    shake.current = Math.max(0, shake.current - delta * 0.6);
    if (!group.current) return;
    const energy = shake.current ** 1.5;
    const time = clock.elapsedTime;
    group.current.rotation.z = Math.sin(time * 17) * energy * 0.045;
    group.current.rotation.x = Math.cos(time * 14) * energy * 0.03;
  });

  const locate = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const local = event.point.clone();
    group.current?.worldToLocal(local);
    return pointToPlacement(profile, local);
  };

  const handleMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const spot = locate(event);
    if (drag.current) {
      drag.current = { ...drag.current, ...spot, moved: true };
      return;
    }
    const canPreview =
      event.pointerType === "mouse" && event.buttons === 0 && !hovering.current;
    ghost.current = canPreview ? spot : null;
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 6 || pressedDecoration.current) return;
    if (selected) {
      select(null);
      return;
    }
    const spot = locate(event);
    hang(spot.height, spot.angle);
    playHang();
  };

  return (
    <group ref={group} scale={tree.size}>
      <Suspense fallback={null}>
        <TreeModel tree={tree} />
      </Suspense>
      <mesh
        geometry={envelope}
        visible={false}
        onPointerDown={(event) => {
          event.stopPropagation();
          pressedDecoration.current = false;
        }}
        onPointerMove={handleMove}
        onPointerOut={() => {
          ghost.current = null;
        }}
        onClick={handleClick}
      />
      <Suspense fallback={null}>
        <Decorations
          profile={profile}
          shake={shake}
          drag={drag}
          onGrab={handleGrab}
          onHover={handleHover}
        />
      </Suspense>
      {!selected && (
        <Suspense fallback={null}>
          <GhostDecoration brush={brush} profile={profile} ghost={ghost} />
        </Suspense>
      )}
      <Garland profile={profile} garland={garland} />
      <StringLights profile={profile} lights={lights} />
      {topper.kind !== "none" && (
        <Suspense fallback={null}>
          <Topper
            key={topper.kind}
            kind={topper.kind}
            color={topper.color}
            profile={profile}
            lit={lights.on}
            shake={shake}
          />
        </Suspense>
      )}
    </group>
  );
}
