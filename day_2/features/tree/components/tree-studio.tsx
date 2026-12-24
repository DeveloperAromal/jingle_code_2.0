"use client";

import { useCallback, useEffect, useState } from "react";
import { useShortcuts } from "../hooks/use-shortcuts";
import { useTree } from "../hooks/use-tree";
import { TreeProvider } from "../provider/tree-provider";
import { ActionBar } from "./action-bar";
import { ControlPanel } from "./panel/control-panel";
import { TreeCanvas } from "./scene/tree-canvas";

function Studio() {
  const { design } = useTree();
  const isBright = design.scene.sky === "morning";
  const [spinning, setSpinning] = useState(false);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  useShortcuts();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const markReady = useCallback(() => setReady(true), []);

  const savePhoto = useCallback((image: Blob) => {
    const url = URL.createObjectURL(image);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-christmas-tree.png";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Photo saved to your downloads.");
  }, []);

  return (
    <>
      <div
        className="absolute inset-0"
        role="img"
        aria-label="Your Christmas tree in a snowy clearing. Use the decorating controls to change it."
      >
        <TreeCanvas spinning={spinning} onPhoto={savePhoto} onReady={markReady} />
      </div>
      {!ready && (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-0 top-[24dvh] text-center font-display text-4xl text-ink-0 min-[900px]:top-1/2 min-[900px]:right-[372px]"
        >
          Fetching the tree…
        </p>
      )}
      <header
        className={`pointer-events-none absolute top-0 left-0 p-4 transition-colors duration-700 min-[900px]:p-7 ${isBright ? "text-brand-900" : "text-ink-0"}`}
      >
        <h1 className="font-display text-4xl leading-none min-[900px]:text-6xl">
          Trim the Tree
        </h1>
        <p className="mt-2 hidden max-w-64 text-sm min-[900px]:block">
          Click the tree to hang a decoration. Drag to look around, scroll to
          get closer.
        </p>
      </header>
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(44dvh+10px)] flex flex-col items-center gap-2 min-[900px]:right-[372px] min-[900px]:bottom-5">
        <p
          role="status"
          className={`rounded-lg bg-ink-0 px-3.5 py-2 text-sm text-ink-950 transition-opacity ${notice ? "opacity-100" : "opacity-0"}`}
        >
          {notice}
        </p>
        <ActionBar
          spinning={spinning}
          onSpin={setSpinning}
          onNotice={setNotice}
        />
      </div>
      <ControlPanel />
    </>
  );
}

export function TreeStudio() {
  return (
    <TreeProvider>
      <Studio />
    </TreeProvider>
  );
}
