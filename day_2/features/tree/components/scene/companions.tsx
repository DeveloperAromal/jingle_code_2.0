"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GIFT_COLORS } from "../../constant";
import { cloneModel, paintModel, setVisible } from "../../helpers/models";
import { send } from "../../helpers/scene-bus";
import { playBell, playGift } from "../../helpers/sound";
import { groundHeight } from "../../helpers/terrain";
import { createSignTexture, paintSign } from "../../helpers/textures";
import { useModel } from "../../hooks/use-model";
import type { Design } from "../../types";

const pointer = {
  onPointerOver: (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "pointer";
  },
  onPointerOut: () => {
    document.body.style.cursor = "";
  },
};

export function Snowman({ scarf, hat }: Pick<Design["scene"], "scarf" | "hat">) {
  const scene = useModel("snowman");
  const model = useMemo(() => cloneModel(scene), [scene]);
  const group = useRef<THREE.Group>(null);
  const cheer = useRef(0);

  useEffect(() => {
    paintModel(model, { cloth: scarf });
    setVisible(model.part("hat_top"), hat === "top");
    setVisible(model.part("hat_santa"), hat === "santa");
  }, [model, scarf, hat]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    cheer.current = Math.max(0, cheer.current - delta / 2.2);
    const energy = Math.min(1, cheer.current * 3);
    const hop = Math.abs(Math.sin((1 - cheer.current) * Math.PI * 3)) * energy;
    if (group.current) {
      group.current.position.y = hop * 0.34;
      group.current.scale.set(1 - hop * 0.04, 1 + hop * 0.07, 1 - hop * 0.04);
    }
    const right = model.part("arm_right");
    const left = model.part("arm_left");
    const head = model.part("head");
    if (right) {
      right.rotation.z =
        Math.sin(time * 1.2) * 0.06 + energy * (0.55 + Math.sin(time * 13) * 0.35);
    }
    if (left) left.rotation.z = Math.sin(time * 1.1) * -0.06 - energy * 0.4;
    if (head) {
      head.rotation.z = Math.sin(time * 0.9) * 0.05;
      head.rotation.y = Math.sin(time * 0.5) * 0.16;
      const brim = model.part("hat_top");
      if (brim) brim.position.y = 0.5 + hop * 0.2;
    }
  });

  const greet = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 6) return;
    cheer.current = 1;
    playBell();
    send("burst", {
      origin: [2.45, 0.5, 1.35],
      spread: [0.5, 0.3, 0.5],
      colors: ["#ffffff"],
      count: 60,
      power: 1.7,
      gravity: 5,
    });
  };

  return (
    <group position={[2.45, 0.02, 1.35]} rotation={[0, -0.3, 0]} scale={0.92}>
      <group ref={group} onClick={greet} {...pointer}>
        <primitive object={model.root} />
      </group>
    </group>
  );
}

export function Reindeer() {
  const scene = useModel("reindeer");
  const model = useMemo(() => cloneModel(scene), [scene]);
  const body = useRef<THREE.Group>(null);
  const leap = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!body.current) return;
    leap.current = Math.max(0, leap.current - delta / 1.1);
    const lift = Math.sin(leap.current * Math.PI);
    body.current.position.y = lift * 0.55;
    body.current.rotation.x = Math.sin(leap.current * Math.PI * 2) * -0.22;
    body.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.012;
  });

  return (
    <group
      position={[-2.6, groundHeight(-2.6, 0.3) + 0.02, 0.3]}
      rotation={[0, 0.6, 0]}
      scale={0.9}
    >
      <group
        ref={body}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta > 6) return;
          leap.current = 1;
          playBell();
        }}
        {...pointer}
      >
        <primitive object={model.root} />
      </group>
    </group>
  );
}

export function Sign({ message }: { message: string }) {
  const scene = useModel("sign");
  const model = useMemo(() => cloneModel(scene), [scene]);
  const texture = useMemo(() => createSignTexture(), []);

  useEffect(() => {
    void paintSign(texture, message);
  }, [texture, message]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <group position={[-2.55, 0, 2.65]} rotation={[0, 0.3, 0]} scale={0.74}>
      <primitive object={model.root} />
      <mesh position={[0, 0.825, 0.092]} raycast={() => null}>
        <planeGeometry args={[1.62, 0.664]} />
        <meshStandardMaterial
          map={texture}
          emissive="#f7f1df"
          emissiveMap={texture}
          emissiveIntensity={0.3}
          transparent
          roughness={0.9}
        />
      </mesh>
    </group>
  );
}

const GIFT_SPOTS: { at: [number, number]; size: number; turn: number }[] = [
  { at: [0.75, 1.75], size: 1.1, turn: 0.3 },
  { at: [-0.75, 1.9], size: 0.92, turn: -0.4 },
  { at: [0.08, 2.25], size: 0.72, turn: 0.75 },
  { at: [1.45, 1.05], size: 0.85, turn: -0.2 },
  { at: [-1.4, 1.2], size: 1.05, turn: 0.5 },
  { at: [1.3, 2.2], size: 0.62, turn: 1 },
  { at: [-0.3, 2.85], size: 0.6, turn: -0.9 },
  { at: [0.75, 2.85], size: 0.75, turn: 0.15 },
];
const SURPRISES = ["gingerbread", "star", "bell", "cane"];

function Gift({ index }: { index: number }) {
  const scene = useModel("gift");
  const surpriseScene = useModel(`decor-${SURPRISES[index % SURPRISES.length]}`);
  const model = useMemo(() => cloneModel(scene), [scene]);
  const surprise = useMemo(() => cloneModel(surpriseScene), [surpriseScene]);
  const [open, setOpen] = useState(false);
  const progress = useRef(0);
  const entrance = useRef(0);
  const toy = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);
  const spot = GIFT_SPOTS[index];
  const colors = GIFT_COLORS[index];

  useEffect(() => {
    paintModel(model, { cloth: colors.paper, ribbon_: colors.ribbon });
    paintModel(surprise, { tint: "#e0a834", cloth: "#c4202b" });
  }, [model, surprise, colors]);

  useFrame(({ clock }, delta) => {
    progress.current = THREE.MathUtils.damp(progress.current, open ? 1 : 0, 6, delta);
    entrance.current = Math.min(1, entrance.current + delta * 2);
    const p = progress.current;
    const lid = model.part("lid");
    if (lid) {
      lid.position.set(0, 0.4 + Math.sin(p * Math.PI) * 0.35, -p * 0.42);
      lid.rotation.x = -p * 1.75;
    }
    if (toy.current) {
      toy.current.visible = p > 0.05;
      toy.current.position.y = 0.4 + p * 0.72 + Math.sin(clock.elapsedTime * 2) * 0.04 * p;
      toy.current.rotation.y = clock.elapsedTime * 1.4;
      toy.current.scale.setScalar(p * 1.5);
    }
    if (group.current) {
      const drop = 1 - entrance.current;
      group.current.position.y = drop * drop * 2.4;
    }
  });

  const toggle = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 6) return;
    setOpen((value) => !value);
    if (open) return;
    playGift();
    send("burst", {
      origin: [spot.at[0], 0.6 * spot.size, spot.at[1]],
      spread: [0.12, 0.1, 0.12],
      colors: [colors.paper, colors.ribbon, "#e0a834", "#f3f4ef", "#2f8858"],
      count: 90,
      power: 3.4,
      gravity: 5.5,
    });
  };

  return (
    <group
      position={[spot.at[0], 0, spot.at[1]]}
      rotation={[0, spot.turn, 0]}
      scale={spot.size}
    >
      <group ref={group} onClick={toggle} {...pointer}>
        <primitive object={model.root} />
      </group>
      <group ref={toy} visible={false}>
        <primitive object={surprise.root} position={[0, 0.22, 0]} />
      </group>
    </group>
  );
}

export function Gifts({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => <Gift key={i} index={i} />);
}
