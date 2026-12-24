"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SKY_SETTINGS } from "../../constant";
import { createRandom } from "../../helpers/random";
import {
  SKY_FRAGMENT,
  SKY_VERTEX,
  SNOW_FRAGMENT,
  SNOW_VERTEX,
} from "../../helpers/shaders";
import type { SkyId } from "../../types";

const FLAKES = 2200;

export function Atmosphere({ sky }: { sky: SkyId }) {
  const settings = SKY_SETTINGS[sky];
  const gl = useThree((state) => state.gl);
  const dome = useRef<THREE.ShaderMaterial>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fog = useRef<THREE.Fog>(null);

  const targets = useMemo(
    () => ({
      top: new THREE.Color(settings.top),
      horizon: new THREE.Color(settings.horizon),
      fog: new THREE.Color(settings.fog),
      hemiSky: new THREE.Color(settings.hemiSky),
      hemiGround: new THREE.Color(settings.hemiGround),
      key: new THREE.Color(settings.key),
    }),
    [settings],
  );

  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color("#050d14") },
      uHorizon: { value: new THREE.Color("#1d4644") },
      uAurora: { value: 0 },
      uStars: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  );

  const environment = useMemo(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(new RoomEnvironment(), 0.04);
    generator.dispose();
    return target;
  }, [gl]);

  useEffect(() => () => environment.dispose(), [environment]);

  useFrame(({ scene }, delta) => {
    const mix = 1 - Math.exp(-delta * 2.4);
    if (dome.current) {
      const values = dome.current.uniforms;
      values.uTime.value += delta;
      values.uTop.value.lerp(targets.top, mix);
      values.uHorizon.value.lerp(targets.horizon, mix);
      values.uAurora.value += (settings.aurora - values.uAurora.value) * mix;
      values.uStars.value += (settings.stars - values.uStars.value) * mix;
    }
    if (hemi.current) {
      hemi.current.color.lerp(targets.hemiSky, mix);
      hemi.current.groundColor.lerp(targets.hemiGround, mix);
      hemi.current.intensity += (settings.hemi - hemi.current.intensity) * mix;
    }
    if (key.current) {
      key.current.color.lerp(targets.key, mix);
      key.current.intensity +=
        (settings.keyIntensity - key.current.intensity) * mix;
    }
    fog.current?.color.lerp(targets.fog, mix);
    scene.environmentIntensity +=
      (settings.environment - scene.environmentIntensity) * mix;
  });

  return (
    <>
      <primitive object={environment.texture} attach="environment" />
      <fog ref={fog} attach="fog" args={["#16353a", 13, 46]} />
      <mesh raycast={() => null} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[80, 32, 20]} />
        <shaderMaterial
          ref={dome}
          uniforms={uniforms}
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      <hemisphereLight ref={hemi} args={["#8fc5c0", "#35505a", 1]} />
      <directionalLight
        ref={key}
        position={[-5.5, 9, 7]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-4}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
    </>
  );
}

export function Snowfall({ amount, calm }: { amount: number; calm: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const random = createRandom(5);
    const seeds = Float32Array.from({ length: FLAKES * 4 }, () => random());
    const made = new THREE.BufferGeometry();
    made.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3),
    );
    made.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));
    return made;
  }, []);
  const uniforms = useMemo(
    () => ({ uTime: { value: 30 }, uScale: { value: 1 } }),
    [],
  );

  useEffect(() => {
    geometry.setDrawRange(0, Math.round(FLAKES * amount));
  }, [geometry, amount]);

  useFrame(({ gl, camera }, delta) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value += delta * (calm ? 0.25 : 1);
    material.current.uniforms.uScale.value =
      (gl.domElement.height * camera.projectionMatrix.elements[5]) / 2;
  });

  return (
    <points
      geometry={geometry}
      frustumCulled={false}
      raycast={() => null}
      visible={amount > 0}
      renderOrder={5}
    >
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={SNOW_VERTEX}
        fragmentShader={SNOW_FRAGMENT}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
