"use client";

import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { Swatches } from "@/components/ui/swatches";
import {
  DECOR_COLORS,
  DECOR_KINDS,
  GARLANDS,
  MAX_DECORATIONS,
  TOPPERS,
} from "../../constant";
import { playHang } from "../../helpers/sound";
import { useTree } from "../../hooks/use-tree";
import type { Design, TopperKind } from "../../types";
import { ThumbnailPicker } from "./thumbnail-picker";

const KIND_OPTIONS = DECOR_KINDS.map((kind) => ({
  ...kind,
  model: `decor-${kind.id}`,
}));

const TOPPER_MODELS: Record<TopperKind, string | null> = {
  star: "decor-star",
  angel: "topper-angel",
  snowflake: "decor-snowflake",
  bow: "decor-bow",
  none: null,
};

const TOPPER_OPTIONS = TOPPERS.map((topper) => ({
  ...topper,
  model: TOPPER_MODELS[topper.id],
}));

export function DecorateTab() {
  const {
    design,
    brush,
    selected,
    setBrush,
    select,
    recolor,
    remove,
    hangAnywhere,
    clearDecorations,
    update,
  } = useTree();
  const { garland, topper, decorations } = design;
  const isFull = decorations.length >= MAX_DECORATIONS;
  const isBare =
    decorations.length === 0 &&
    topper.kind === "none" &&
    garland.kind === "none";
  const selectedName = DECOR_KINDS.find((kind) => kind.id === selected?.kind)?.name;

  const changeGarland = (patch: Partial<Design["garland"]>, mergeKey?: string) =>
    update(
      (current) => ({ ...current, garland: { ...current.garland, ...patch } }),
      mergeKey,
    );
  const changeTopper = (patch: Partial<Design["topper"]>, mergeKey?: string) =>
    update(
      (current) => ({ ...current, topper: { ...current.topper, ...patch } }),
      mergeKey,
    );

  return (
    <>
      {selected ? (
        <section className="space-y-4 rounded-xl bg-brand-50 p-4">
          <div>
            <h3 className="text-sm font-medium">{selectedName} selected</h3>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              Drag it on the tree or use the arrow keys to move it.
            </p>
          </div>
          <Swatches
            label="Change its colour"
            value={selected.color}
            colors={DECOR_COLORS}
            onChange={(color) => recolor(selected.id, color)}
          />
          <div className="flex gap-2">
            <Button size="small" onClick={() => select(null)}>
              Done
            </Button>
            <Button
              size="small"
              variant="danger"
              onClick={() => remove(selected.id)}
            >
              Take it off
            </Button>
          </div>
        </section>
      ) : (
        <>
          <ThumbnailPicker
            label="Decoration"
            value={brush.kind}
            options={KIND_OPTIONS}
            color={brush.color}
            columns={4}
            onChange={(kind) => setBrush({ ...brush, kind })}
          />
          <Swatches
            label="Decoration colour"
            value={brush.color}
            colors={DECOR_COLORS}
            onChange={(color) => setBrush({ ...brush, color })}
          />
          <div>
            <div className="flex gap-2">
              <Button
                size="small"
                aria-disabled={isFull || undefined}
                onClick={() => {
                  if (isFull) return;
                  hangAnywhere();
                  playHang();
                }}
              >
                Hang one for me
              </Button>
              <Button
                size="small"
                variant="outline"
                aria-disabled={isBare || undefined}
                onClick={() => {
                  if (!isBare) clearDecorations();
                }}
              >
                Take everything off
              </Button>
            </div>
            <p
              className="mt-2 text-[13px] text-muted-foreground"
              aria-live="polite"
            >
              {isFull
                ? `The tree is full at ${MAX_DECORATIONS}. Take one off to add more.`
                : `${decorations.length} on the tree. Click the tree to hang more.`}
            </p>
          </div>
        </>
      )}

      <Segmented
        label="Garland"
        value={garland.kind}
        options={GARLANDS}
        onChange={(kind) => changeGarland({ kind })}
      />
      {garland.kind !== "none" && (
        <>
          <Swatches
            label="Garland colour"
            value={garland.color}
            colors={DECOR_COLORS}
            onChange={(color) => changeGarland({ color }, "garland-color")}
          />
          <Slider
            label="Times around"
            value={garland.turns}
            min={3}
            max={8}
            step={1}
            display={String(garland.turns)}
            onChange={(turns) => changeGarland({ turns }, "garland-turns")}
          />
        </>
      )}

      <ThumbnailPicker
        label="Tree topper"
        value={topper.kind}
        options={TOPPER_OPTIONS}
        color={topper.color}
        columns={5}
        onChange={(kind) => changeTopper({ kind })}
      />
      {topper.kind !== "none" && (
        <Swatches
          label="Topper colour"
          value={topper.color}
          colors={DECOR_COLORS}
          onChange={(color) => changeTopper({ color }, "topper-color")}
        />
      )}
    </>
  );
}
