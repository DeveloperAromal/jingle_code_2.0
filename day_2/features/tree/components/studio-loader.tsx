"use client";

import dynamic from "next/dynamic";

const TreeStudio = dynamic(
  () => import("./tree-studio").then((module) => module.TreeStudio),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 grid place-items-center text-ink-0">
        <p role="status" className="font-display text-4xl">
          Fetching the tree…
        </p>
      </div>
    ),
  },
);

export function StudioLoader() {
  return <TreeStudio />;
}
