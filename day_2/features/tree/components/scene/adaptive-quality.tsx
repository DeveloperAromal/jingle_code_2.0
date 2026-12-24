"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

const LOWEST = 0.8;
const STEP = 0.15;
const WINDOW = 1.5;
const WARM_UP = 4;

export function AdaptiveQuality() {
  const setDpr = useThree((state) => state.setDpr);
  const ratio = useRef(1);
  const sample = useRef({ frames: 0, time: 0, age: 0 });

  useEffect(() => {
    ratio.current = Math.min(1.5, window.devicePixelRatio);
    setDpr(ratio.current);
  }, [setDpr]);

  useFrame((_, delta) => {
    const current = sample.current;
    current.age += delta;
    if (current.age < WARM_UP || delta > 0.25) return;
    current.frames += 1;
    current.time += delta;
    if (current.time < WINDOW) return;
    const fps = current.frames / current.time;
    current.frames = 0;
    current.time = 0;
    if (fps < 42 && ratio.current > LOWEST) {
      ratio.current = Math.max(LOWEST, ratio.current - STEP);
      setDpr(ratio.current);
    }
  });

  return null;
}
