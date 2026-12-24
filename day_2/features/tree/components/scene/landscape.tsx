"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cloneModel, decorParts } from "../../helpers/models";
import { createRandom } from "../../helpers/random";
import { groundHeight } from "../../helpers/terrain";
import { glowTexture } from "../../helpers/textures";
import { useModel } from "../../hooks/use-model";

const CABIN: [number, number, number] = [-6.6, 0, -7.2];
const LAMPS: [number, number][] = [
  [3.5, -1.9],
  [-3.9, -2.9],
];

function Ground() {
  const geometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(100, 100, 130, 130);
    plane.rotateX(-Math.PI / 2);
    const position = plane.attributes.position;
    for (let i = 0; i < position.count; i++) {
      position.setY(i, groundHeight(position.getX(i), position.getZ(i)));
    }
    plane.computeVertexNormals();
    return plane;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow raycast={() => null}>
      <meshStandardMaterial color="#e6eff2" roughness={0.95} />
    </mesh>
  );
}

function Forest() {
  const scene = useModel("pine");
  const parts = useMemo(() => {
    const list = decorParts(scene);
    for (const part of list) {
      if (part.material.name === "foliage") part.material.color.set("#254d3b");
    }
    return list;
  }, [scene]);
  const matrices = useMemo(() => {
    const random = createRandom(77);
    const list: THREE.Matrix4[] = [];
    const helper = new THREE.Object3D();
    for (let i = 0; i < 260 && list.length < 92; i++) {
      const angle = random() * Math.PI * 2;
      const distance = 9.5 + random() * 24;
      const x = Math.sin(angle) * distance;
      const z = Math.cos(angle) * distance;
      const nearCabin = Math.hypot(x - CABIN[0], z - CABIN[2]) < 3.6;
      const blocksView = z > 5 && Math.abs(x) < 9;
      if (nearCabin || blocksView) continue;
      helper.position.set(x, groundHeight(x, z) - 0.1, z);
      helper.rotation.y = random() * 6;
      const size = 0.8 + random() * 0.95;
      helper.scale.set(size, size * (0.95 + random() * 0.35), size);
      helper.updateMatrix();
      list.push(helper.matrix.clone());
    }
    return list;
  }, []);
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]);

  useLayoutEffect(() => {
    for (const mesh of meshes.current) {
      if (!mesh) continue;
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [matrices]);

  return parts.map((part, i) => (
    <instancedMesh
      key={part.geometry.uuid}
      ref={(mesh) => {
        meshes.current[i] = mesh;
      }}
      args={[part.geometry, part.material, matrices.length]}
      raycast={() => null}
    />
  ));
}

function Smoke({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const sprite = child as THREE.Sprite;
      const life = (clock.elapsedTime * 0.11 + i / 9) % 1;
      sprite.position.set(
        Math.sin(life * 5 + i) * 0.16 + life * 0.9,
        life * 2.7,
        0,
      );
      sprite.scale.setScalar(0.35 + life * 1.5);
      sprite.material.opacity = Math.sin(life * Math.PI) * 0.24;
    });
  });

  return (
    <group ref={group} position={position}>
      {Array.from({ length: 9 }, (_, i) => (
        <sprite key={i} raycast={() => null}>
          <spriteMaterial
            map={glowTexture()}
            color="#dfe8ea"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

function Cabin() {
  const scene = useModel("cabin");
  const model = useMemo(() => cloneModel(scene, false), [scene]);
  const y = groundHeight(CABIN[0], CABIN[2]) - 0.08;

  return (
    <group position={[CABIN[0], y, CABIN[2]]} rotation={[0, 0.62, 0]}>
      <primitive object={model.root} />
      <Smoke position={[0.95, 4, -0.5]} />
    </group>
  );
}

function Lamp({ x, z }: { x: number; z: number }) {
  const scene = useModel("lamp");
  const model = useMemo(() => cloneModel(scene), [scene]);

  return (
    <group position={[x, groundHeight(x, z), z]}>
      <primitive object={model.root} />
      <sprite position={[0, 2.4, 0]} scale={1.7} raycast={() => null}>
        <spriteMaterial
          map={glowTexture()}
          color="#ffc873"
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <pointLight
        position={[0, 2.35, 0]}
        color="#ffbe6b"
        intensity={5.5}
        distance={7}
        decay={1.7}
      />
    </group>
  );
}

function ShadowTicker() {
  const frame = useRef(0);

  useFrame(({ gl }) => {
    frame.current += 1;
    gl.shadowMap.autoUpdate = false;
    if (frame.current < 30 || frame.current % 10 === 0) {
      gl.shadowMap.needsUpdate = true;
    }
  });

  useEffect(() => {
    frame.current = 0;
  }, []);

  return null;
}

export function Landscape() {
  return (
    <>
      <Ground />
      <Forest />
      <Cabin />
      {LAMPS.map(([x, z]) => (
        <Lamp key={x} x={x} z={z} />
      ))}
      <ShadowTicker />
    </>
  );
}
