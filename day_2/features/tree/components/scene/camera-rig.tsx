"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PANEL_WIDTH } from "../../constant";
import { listen } from "../../helpers/scene-bus";

const TARGET = new THREE.Vector3(0, 2.2, 0);

function applyOffset(
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
) {
  camera.fov = width >= 900 ? 38 : 50;
  if (width >= 900) {
    camera.setViewOffset(width, height, (PANEL_WIDTH + 16) / 2, 26, width, height);
  } else {
    camera.setViewOffset(width, height, 0, height * 0.17, width, height);
  }
}

export function CameraRig({
  spinning,
  onPhoto,
}: {
  spinning: boolean;
  onPhoto: (image: Blob) => void;
}) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const controls = useRef<OrbitControls | null>(null);
  const wide = width >= 900;

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.target.copy(TARGET);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.07;
    orbit.minPolarAngle = 0.7;
    orbit.maxPolarAngle = 1.56;
    orbit.rotateSpeed = 0.7;
    orbit.autoRotateSpeed = 0.9;
    controls.current = orbit;
    const unlisten = listen("lock", (locked) => {
      orbit.enabled = !locked;
    });
    return () => {
      unlisten();
      orbit.dispose();
      controls.current = null;
    };
  }, [camera, gl]);

  useEffect(() => {
    const distance = wide ? 11.6 : 14.5;
    camera.position.set(0.5, 2.7, distance);
    if (controls.current) {
      controls.current.minDistance = 4;
      controls.current.maxDistance = distance + 4;
    }
  }, [camera, wide]);

  useEffect(() => {
    applyOffset(camera, width, height);
  }, [camera, width, height]);

  useEffect(
    () =>
      listen("photo", () => {
        camera.clearViewOffset();
        gl.render(scene, camera);
        gl.domElement.toBlob((blob) => {
          if (blob) onPhoto(blob);
        }, "image/png");
        applyOffset(camera, width, height);
      }),
    [camera, gl, scene, width, height, onPhoto],
  );

  useFrame((_, delta) => {
    if (!controls.current) return;
    controls.current.autoRotate = spinning;
    controls.current.update(delta);
  });

  return null;
}
