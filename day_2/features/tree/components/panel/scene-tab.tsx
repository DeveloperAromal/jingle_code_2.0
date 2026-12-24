"use client";

import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { Swatches } from "@/components/ui/swatches";
import { Switch } from "@/components/ui/switch";
import {
  DECOR_COLORS,
  HATS,
  MAX_GIFTS,
  MAX_MESSAGE,
  SKIES,
} from "../../constant";
import { cleanMessage } from "../../helpers/design-codec";
import { useTree } from "../../hooks/use-tree";
import type { Design } from "../../types";

export function SceneTab() {
  const { design, update } = useTree();
  const { scene } = design;
  const change = (patch: Partial<Design["scene"]>, mergeKey?: string) =>
    update(
      (current) => ({ ...current, scene: { ...current.scene, ...patch } }),
      mergeKey,
    );

  return (
    <>
      <Segmented
        label="Sky"
        value={scene.sky}
        options={SKIES}
        onChange={(sky) => change({ sky })}
      />
      <Slider
        label="Snowfall"
        value={scene.snowfall}
        min={0}
        max={1}
        step={0.05}
        display={scene.snowfall === 0 ? "Off" : `${Math.round(scene.snowfall * 100)}%`}
        onChange={(snowfall) => change({ snowfall }, "snowfall")}
      />
      <label className="block">
        <span className="flex justify-between text-sm">
          <span className="font-medium">Message on the sign</span>
          <span className="text-muted-foreground tabular-nums">
            {scene.message.length}/{MAX_MESSAGE}
          </span>
        </span>
        <input
          type="text"
          value={scene.message}
          maxLength={MAX_MESSAGE}
          placeholder="Merry Christmas"
          onChange={(event) =>
            change({ message: cleanMessage(event.target.value) }, "message")
          }
          className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none placeholder:text-ink-500 focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      <Slider
        label="Presents"
        value={scene.gifts}
        min={0}
        max={MAX_GIFTS}
        step={1}
        display={String(scene.gifts)}
        onChange={(gifts) => change({ gifts }, "gifts")}
      />
      <Switch
        label="Reindeer"
        checked={scene.reindeer}
        onChange={(reindeer) => change({ reindeer })}
      />
      <Switch
        label="Snowman"
        checked={scene.snowman}
        onChange={(snowman) => change({ snowman })}
      />
      {scene.snowman && (
        <>
          <Segmented
            label="Snowman's hat"
            value={scene.hat}
            options={HATS}
            onChange={(hat) => change({ hat })}
          />
          <Swatches
            label="Snowman's scarf"
            value={scene.scarf}
            colors={DECOR_COLORS}
            onChange={(scarf) => change({ scarf }, "scarf")}
          />
        </>
      )}
    </>
  );
}
