"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { TreeProfile } from "../../helpers/profile";
import { ribbonGeometry, spiral, tinselTuft } from "../../helpers/spiral";
import type { Design } from "../../types";

function Ribbon({ profile, garland }: GarlandProps) {
  const geometry = useMemo(
    () => ribbonGeometry(spiral(profile, garland.turns, 0.6, 0.05, 0.13), 0.062),
    [profile, garland.turns],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow raycast={() => null}>
      <meshStandardMaterial
        color={garland.color}
        roughness={0.38}
        metalness={0.15}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Strand({
  profile,
  garland,
  tinsel,
}: GarlandProps & { tinsel: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const points = useMemo(
    () => spiral(profile, garland.turns, 0.6, tinsel ? 0.062 : 0.088, 0.13),
    [profile, garland.turns, tinsel],
  );
  const geometry = useMemo(
    () => (tinsel ? tinselTuft() : new THREE.SphereGeometry(0.036, 12, 8)),
    [tinsel],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const helper = new THREE.Object3D();
    points.forEach(({ position, outward }, i) => {
      helper.position.copy(position).addScaledVector(outward, 0.035);
      if (tinsel) {
        helper.rotation.set(i * 1.7, i * 2.3, i * 0.9);
        helper.scale.setScalar(0.082 + Math.sin(i * 2.1) * 0.014);
      } else {
        helper.scale.setScalar(i % 6 === 0 ? 1.45 : 1);
      }
      helper.updateMatrix();
      mesh.current?.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [points, tinsel]);

  return (
    <instancedMesh
      key={points.length}
      ref={mesh}
      args={[geometry, undefined, points.length]}
      castShadow={!tinsel}
      frustumCulled={false}
      raycast={() => null}
    >
      <meshStandardMaterial
        color={garland.color}
        roughness={tinsel ? 0.24 : 0.2}
        metalness={tinsel ? 0.7 : 0.45}
        side={tinsel ? THREE.DoubleSide : THREE.FrontSide}
      />
    </instancedMesh>
  );
}

type GarlandProps = { profile: TreeProfile; garland: Design["garland"] };

export function Garland(props: GarlandProps) {
  if (props.garland.kind === "none") return null;
  if (props.garland.kind === "ribbon") return <Ribbon {...props} />;
  const tinsel = props.garland.kind === "tinsel";
  return <Strand key={props.garland.kind} {...props} tinsel={tinsel} />;
}
