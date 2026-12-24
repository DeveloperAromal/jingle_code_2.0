"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cloneModel } from "../../helpers/models";
import { listen, send } from "../../helpers/scene-bus";
import { playSleigh } from "../../helpers/sound";
import { useModel } from "../../hooks/use-model";
import { useTree } from "../../hooks/use-tree";

const DURATION = 10;
const TEAM: [number, number][] = [
  [2.6, 0.42],
  [2.6, -0.42],
  [4.3, 0.42],
  [4.3, -0.42],
];

export function Santa() {
  const { addGift } = useTree();
  const sleighScene = useModel("sleigh");
  const reindeerScene = useModel("reindeer");
  const sleigh = useMemo(() => cloneModel(sleighScene, false), [sleighScene]);
  const team = useMemo(
    () => TEAM.map(() => cloneModel(reindeerScene, false)),
    [reindeerScene],
  );
  const reins = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (const z of [-0.42, 0.42]) {
      points.push(
        new THREE.Vector3(0.6, 1.15, z * 0.5),
        new THREE.Vector3(2.6, 1.05, z),
        new THREE.Vector3(2.6, 1.05, z),
        new THREE.Vector3(4.6, 1.1, z),
      );
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);
  const group = useRef<THREE.Group>(null);
  const flight = useRef(-1);
  const delivered = useRef(false);
  const trail = useRef(0);

  useEffect(() => () => reins.dispose(), [reins]);

  useEffect(
    () =>
      listen("santa", () => {
        if (flight.current >= 0) return;
        flight.current = 0;
        delivered.current = false;
        playSleigh();
      }),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    group.current.visible = flight.current >= 0;
    if (flight.current < 0) return;
    flight.current += delta / DURATION;
    const p = flight.current;
    if (p >= 1) {
      flight.current = -1;
      return;
    }
    const x = -15 + p * 30;
    const y = 4.05 + Math.sin(p * Math.PI) * 1.15 + Math.sin(p * 22) * 0.1;
    const z = -4.4 - Math.sin(p * Math.PI) * 0.6;
    group.current.position.set(x, y, z);
    group.current.rotation.set(0, 0, Math.cos(p * Math.PI) * 0.16 + Math.cos(p * 22) * 0.03);

    team.forEach((deer, i) => {
      const stride = clock.elapsedTime * 11 + i * 0.9;
      deer.root.position.y = Math.sin(stride) * 0.06 + 0.1;
      for (const side of ["left", "right"]) {
        const front = deer.part(`leg_front_${side}`);
        const back = deer.part(`leg_back_${side}`);
        const lag = side === "left" ? 0 : 0.5;
        if (front) front.rotation.x = -0.35 + Math.sin(stride + lag) * 0.75;
        if (back) back.rotation.x = 0.35 + Math.sin(stride + 2.4 + lag) * 0.75;
      }
    });

    trail.current += delta;
    if (trail.current > 0.07) {
      trail.current = 0;
      send("burst", {
        origin: [x - 0.9, y + 0.2, z],
        spread: [0.3, 0.12, 0.4],
        colors: ["#ffd98a", "#b8ffd4", "#ffffff"],
        count: 5,
        power: 0.35,
        gravity: 0.7,
      });
    }
    if (p > 0.52 && !delivered.current) {
      delivered.current = true;
      addGift();
    }
  });

  return (
    <group ref={group} visible={false} scale={0.72}>
      <primitive object={sleigh.root} />
      {team.map((deer, i) => (
        <group key={i} position={[TEAM[i][0], 0, TEAM[i][1]]} rotation={[0, Math.PI / 2, 0]} scale={0.8}>
          <primitive object={deer.root} />
        </group>
      ))}
      <lineSegments geometry={reins}>
        <lineBasicMaterial color="#d9a441" />
      </lineSegments>
    </group>
  );
}
