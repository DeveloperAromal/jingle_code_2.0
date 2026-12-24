"use client";

import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LIGHT_PALETTES, PATTERNS } from "../../constant";
import { useTree } from "../../hooks/use-tree";
import type { Design } from "../../types";

const CARD =
  "flex cursor-pointer items-center gap-2.5 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors hover:bg-ink-100 has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:ring-2 has-focus-visible:ring-ring";

export function LightsTab() {
  const { design, update } = useTree();
  const { lights } = design;
  const change = (patch: Partial<Design["lights"]>, mergeKey?: string) =>
    update(
      (current) => ({ ...current, lights: { ...current.lights, ...patch } }),
      mergeKey,
    );

  return (
    <>
      <Switch
        label="Tree lights"
        checked={lights.on}
        onChange={(on) => change({ on })}
      />
      <fieldset role="radiogroup" className="min-w-0">
        <legend className="mb-2 text-sm font-medium">Bulbs</legend>
        <div className="grid grid-cols-2 gap-2">
          {LIGHT_PALETTES.map((palette) => (
            <label key={palette.id} className={CARD}>
              <input
                type="radio"
                name="Bulbs"
                className="sr-only"
                checked={lights.palette === palette.id}
                onChange={() => change({ palette: palette.id, on: true })}
              />
              <span aria-hidden className="flex gap-0.5">
                {palette.colors.slice(0, 5).map((color) => (
                  <span
                    key={color}
                    className="h-4 w-1.5 rounded-full border border-ink-950/10"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
              {palette.name}
            </label>
          ))}
          <label
            className={`${CARD} ${lights.palette === "custom" ? "border-brand-600! bg-brand-50" : ""}`}
          >
            <span
              aria-hidden
              className="size-4.5 rounded-full border border-ink-950/15"
              style={{ backgroundColor: lights.custom }}
            />
            Your colour
            <input
              type="color"
              className="sr-only"
              value={lights.custom}
              onClick={() => change({ palette: "custom", on: true })}
              onChange={(event) =>
                change(
                  { palette: "custom", custom: event.target.value, on: true },
                  "light-color",
                )
              }
            />
          </label>
        </div>
      </fieldset>
      <Segmented
        label="Pattern"
        value={lights.pattern}
        options={PATTERNS}
        onChange={(pattern) => change({ pattern, on: true })}
      />
      {lights.pattern !== "steady" && (
        <Slider
          label="Speed"
          value={lights.speed}
          min={0.2}
          max={3}
          step={0.1}
          display={`${lights.speed.toFixed(1)}×`}
          onChange={(speed) => change({ speed }, "light-speed")}
        />
      )}
      <Slider
        label="Brightness"
        value={lights.brightness}
        min={0.3}
        max={1.6}
        step={0.05}
        display={`${Math.round(lights.brightness * 100)}%`}
        onChange={(brightness) => change({ brightness }, "light-brightness")}
      />
    </>
  );
}
