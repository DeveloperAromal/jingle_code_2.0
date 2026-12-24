"use client";

import {
  Camera,
  Gift,
  Lightbulb,
  LightbulbOff,
  Link2,
  Music,
  RotateCw,
  Snowflake,
  VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";
import { shareUrl } from "../helpers/design-codec";
import { send } from "../helpers/scene-bus";
import { startMusic, stopMusic } from "../helpers/sound";
import { useTree } from "../hooks/use-tree";

type ActionBarProps = {
  spinning: boolean;
  onSpin: (spinning: boolean) => void;
  onNotice: (message: string) => void;
};

export function ActionBar({ spinning, onSpin, onNotice }: ActionBarProps) {
  const { design, update } = useTree();
  const [playing, setPlaying] = useState(false);
  const lit = design.lights.on;

  useEffect(() => () => stopMusic(), []);

  const share = async () => {
    const url = shareUrl(design);
    try {
      await navigator.clipboard.writeText(url);
      onNotice("Link copied. Anyone who opens it sees this tree.");
    } catch {
      window.prompt("Copy this link to share your tree", url);
    }
  };

  const actions = [
    { name: "Shake the tree", short: "Shake", icon: Snowflake, run: () => send("shake") },
    { name: "Call Santa", short: "Call Santa", icon: Gift, run: () => send("santa") },
    {
      name: lit ? "Turn lights off" : "Turn lights on",
      short: "Lights",
      icon: lit ? Lightbulb : LightbulbOff,
      pressed: lit,
      run: () =>
        update((current) => ({
          ...current,
          lights: { ...current.lights, on: !current.lights.on },
        })),
    },
    {
      name: playing ? "Stop the music" : "Play carols",
      short: "Carols",
      icon: playing ? Music : VolumeX,
      pressed: playing,
      run: () => {
        if (playing) stopMusic();
        else startMusic();
        setPlaying(!playing);
      },
    },
    {
      name: spinning ? "Stop turning" : "Turn slowly",
      short: "Turn",
      icon: RotateCw,
      pressed: spinning,
      run: () => onSpin(!spinning),
    },
    { name: "Save a photo", short: "Photo", icon: Camera, run: () => send("photo") },
    { name: "Copy a link to this tree", short: "Share", icon: Link2, run: () => void share() },
  ];

  return (
    <div
      role="toolbar"
      aria-label="Scene actions"
      className="pointer-events-auto flex rounded-xl bg-ink-950/75 p-1 text-ink-50 backdrop-blur-md"
    >
      {actions.map((action) => (
        <button
          key={action.short}
          type="button"
          title={action.name}
          aria-label={action.name}
          aria-pressed={action.pressed}
          onClick={action.run}
          className={`flex min-w-11 flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] outline-none transition-colors hover:bg-ink-50/12 focus-visible:ring-2 focus-visible:ring-brand-300 min-[420px]:px-3 ${action.pressed ? "text-brand-200" : ""}`}
        >
          <action.icon aria-hidden className="size-4.5" strokeWidth={1.75} />
          <span className="whitespace-nowrap max-[560px]:sr-only">
            {action.short}
          </span>
        </button>
      ))}
    </div>
  );
}
