"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LIGHT_PALETTES, PATTERNS } from "../../constant";
import type { TreeProfile } from "../../helpers/profile";
import { GLOW_FRAGMENT, GLOW_VERTEX } from "../../helpers/shaders";
import { spiral } from "../../helpers/spiral";
import type { Design } from "../../types";

export function lightColors(lights: Design["lights"]) {
  if (lights.palette === "custom") return [lights.custom];
  return (
    LIGHT_PALETTES.find((item) => item.id === lights.palette)?.colors ??
    LIGHT_PALETTES[0].colors
  );
}

export function StringLights({
  profile,
  lights,
}: {
  profile: TreeProfile;
  lights: Design["lights"];
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const spill = useRef<THREE.PointLight>(null);
  const colors = lightColors(lights);
  const colorKey = colors.join();

  const wire = useMemo(() => {
    const points = spiral(profile, 7, Math.PI, 0.09, 0.05);
    const curve = new THREE.CatmullRomCurve3(points.map((p) => p.position));
    return new THREE.TubeGeometry(curve, 520, 0.007, 4);
  }, [profile]);

  const bulbs = useMemo(() => {
    const points = spiral(profile, 7, Math.PI, 0.17, 0.05);
    const palette = colorKey.split(",").map((value) => new THREE.Color(value));
    const position = new Float32Array(points.length * 3);
    const tone = new Float32Array(points.length * 3);
    const phase = new Float32Array(points.length);
    const size = new Float32Array(points.length);
    points.forEach((point, i) => {
      point.position
        .clone()
        .addScaledVector(point.outward, 0.045)
        .toArray(position, i * 3);
      palette[i % palette.length].toArray(tone, i * 3);
      phase[i] = i / points.length;
      size[i] = 0.36 + ((i * 7) % 5) * 0.02;
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("tone", new THREE.BufferAttribute(tone, 3));
    geometry.setAttribute("phase", new THREE.BufferAttribute(phase, 1));
    geometry.setAttribute("size", new THREE.BufferAttribute(size, 1));
    return geometry;
  }, [profile, colorKey]);

  useEffect(() => () => wire.dispose(), [wire]);
  useEffect(() => () => bulbs.dispose(), [bulbs]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPattern: { value: 0 },
      uPower: { value: 0 },
      uScale: { value: 1 },
    }),
    [],
  );

  const spillColor = useMemo(() => {
    const mixed = new THREE.Color(0, 0, 0);
    const list = colorKey.split(",");
    for (const value of list) mixed.add(new THREE.Color(value));
    return mixed.multiplyScalar(1 / list.length);
  }, [colorKey]);

  useFrame(({ gl, camera }, delta) => {
    if (!material.current || !spill.current) return;
    const values = material.current.uniforms;
    const target = lights.on ? lights.brightness : 0;
    values.uPower.value = THREE.MathUtils.damp(values.uPower.value, target, 7, delta);
    values.uTime.value += delta * lights.speed;
    values.uPattern.value = PATTERNS.findIndex((p) => p.id === lights.pattern);
    values.uScale.value =
      (gl.domElement.height * camera.projectionMatrix.elements[5]) / 2;
    const breath =
      lights.pattern === "breathe"
        ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(values.uTime.value * 1.5))
        : 1;
    spill.current.intensity = values.uPower.value * 6.5 * breath;
  });

  return (
    <group>
      <mesh geometry={wire}>
        <meshStandardMaterial color="#17281f" roughness={0.8} />
      </mesh>
      <points geometry={bulbs} raycast={() => null} renderOrder={3}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={GLOW_VERTEX}
          fragmentShader={GLOW_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <pointLight
        ref={spill}
        position={[0.3, 1.9, 2.9]}
        color={spillColor}
        distance={9}
        decay={1.7}
        intensity={0}
      />
    </group>
  );
}
