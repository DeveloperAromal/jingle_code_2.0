"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { listen } from "../../helpers/scene-bus";

const POOL = 700;

type Particle = {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  gravity: number;
  life: number;
  span: number;
};

const helper = new THREE.Object3D();
const color = new THREE.Color();

export function Bursts() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cursor = useRef(0);
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: POOL }, () => ({
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        spin: new THREE.Vector3(),
        gravity: 0,
        life: 0,
        span: 1,
      })),
    [],
  );
  const pool = useRef(particles);

  useEffect(
    () =>
      listen("burst", (burst) => {
        const jitter = () => Math.random() * 2 - 1;
        for (let i = 0; i < burst.count; i++) {
          const index = cursor.current;
          cursor.current = (index + 1) % POOL;
          const particle = pool.current[index];
          particle.position.set(
            burst.origin[0] + jitter() * burst.spread[0],
            burst.origin[1] + jitter() * burst.spread[1],
            burst.origin[2] + jitter() * burst.spread[2],
          );
          particle.velocity.set(
            jitter() * burst.power * 0.5,
            (0.25 + Math.random() * 0.75) * burst.power,
            jitter() * burst.power * 0.5,
          );
          particle.spin.set(jitter() * 9, jitter() * 9, jitter() * 9);
          particle.gravity = burst.gravity;
          particle.span = 1.3 + Math.random() * 1.1;
          particle.life = particle.span;
          color.set(burst.colors[i % burst.colors.length]);
          mesh.current?.setColorAt(index, color);
        }
        if (mesh.current?.instanceColor) {
          mesh.current.instanceColor.needsUpdate = true;
        }
      }),
    [],
  );

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const step = Math.min(delta, 0.05);
    let alive = false;
    pool.current.forEach((particle, i) => {
      if (particle.life <= 0) {
        helper.scale.setScalar(0);
      } else {
        alive = true;
        particle.life -= step;
        particle.velocity.y -= particle.gravity * step;
        particle.velocity.multiplyScalar(1 - 0.9 * step);
        particle.position.addScaledVector(particle.velocity, step);
        if (particle.position.y < 0.03) particle.position.y = 0.03;
        helper.position.copy(particle.position);
        helper.rotation.set(
          particle.spin.x * particle.life,
          particle.spin.y * particle.life,
          particle.spin.z * particle.life,
        );
        const fade = Math.min(1, (particle.life / particle.span) * 3);
        helper.scale.setScalar(Math.max(0, fade));
      }
      helper.updateMatrix();
      mesh.current?.setMatrixAt(i, helper.matrix);
    });
    mesh.current.visible = alive;
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, POOL]}
      frustumCulled={false}
      raycast={() => null}
      visible={false}
    >
      <planeGeometry args={[0.055, 0.04]} />
      <meshBasicMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
