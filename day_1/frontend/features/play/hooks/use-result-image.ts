"use client";

import { useEffect, useRef, useState } from "react";
import { errorMessage } from "@/features/console/helpers/errors";
import { drawResultImage, toImageFile } from "../helpers/result-image";
import type { ResultCard } from "../types";

export function useResultImage(card: ResultCard) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [firstCard] = useState(card);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function draw(canvas: HTMLCanvasElement) {
      try {
        await drawResultImage(canvas, firstCard);
        const image = await toImageFile(canvas);
        if (isActive) setFile(image);
      } catch (cause) {
        if (isActive) setError(errorMessage(cause));
      }
    }

    if (canvasRef.current) void draw(canvasRef.current);
    return () => {
      isActive = false;
    };
  }, [firstCard]);

  function download() {
    if (!file) return;

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const canShare =
    file !== null &&
    window.matchMedia("(pointer: coarse)").matches &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  async function share(text: string) {
    if (!file) return;

    try {
      await navigator.share({ files: [file], text });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError("Sharing didn't work. Download the image instead.");
    }
  }

  return { canvasRef, file, error, canShare, download, share };
}
