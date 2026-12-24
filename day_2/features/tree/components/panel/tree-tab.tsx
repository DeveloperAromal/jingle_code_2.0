"use client";

import { Slider } from "@/components/ui/slider";
import { Swatches } from "@/components/ui/swatches";
import { Switch } from "@/components/ui/switch";
import { FOLIAGE_COLORS, LOOKS, TREE_STYLES } from "../../constant";
import { useTree } from "../../hooks/use-tree";
import type { Design } from "../../types";
import { ThumbnailPicker } from "./thumbnail-picker";

const STYLE_OPTIONS = TREE_STYLES.map((style) => ({
  ...style,
  model: `tree-${style.id}`,
}));

export function TreeTab() {
  const { design, update, applyLook } = useTree();
  const { tree } = design;
  const change = (patch: Partial<Design["tree"]>, mergeKey?: string) =>
    update(
      (current) => ({ ...current, tree: { ...current.tree, ...patch } }),
      mergeKey,
    );

  return (
    <>
      <ThumbnailPicker
        label="Tree"
        value={tree.style}
        options={STYLE_OPTIONS}
        color={tree.foliage}
        columns={5}
        tall
        onChange={(style) => change({ style })}
      />
      <Swatches
        label="Needles"
        value={tree.foliage}
        colors={FOLIAGE_COLORS}
        onChange={(foliage) => change({ foliage }, "foliage")}
      />
      <Slider
        label="Size"
        value={tree.size}
        min={0.7}
        max={1.2}
        step={0.01}
        display={`${Math.round(tree.size * 100)}%`}
        onChange={(size) => change({ size }, "size")}
      />
      <div>
        <h3 className="text-sm font-medium">Decorate it for me</h3>
        <p className="mt-0.5 mb-2.5 text-[13px] text-muted-foreground">
          Replaces what is on the tree. You can undo it.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {LOOKS.map((look) => (
            <button
              key={look.id}
              type="button"
              onClick={() => applyLook(look.id)}
              className="flex items-center gap-2.5 rounded-lg border border-input px-3 py-2.5 text-left text-sm outline-none transition-colors hover:bg-ink-100 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span aria-hidden className="flex -space-x-1.5">
                {look.swatch.map((color) => (
                  <span
                    key={color}
                    className="size-4.5 rounded-full border border-ink-950/15"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              {look.name}
            </button>
          ))}
        </div>
      </div>
      {tree.style !== "paper" && (
        <Switch
          label="Snow on the branches"
          checked={tree.snow}
          onChange={(snow) => change({ snow })}
        />
      )}
    </>
  );
}
