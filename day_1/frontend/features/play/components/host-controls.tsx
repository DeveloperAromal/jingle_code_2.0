"use client";

import { useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { isLastQuestion } from "../helpers/game";
import { useHostControls } from "../hooks/use-host-controls";
import type { LiveGame, NextStatus } from "../types";
import { EndGameDialog } from "./end-game-dialog";

type HostControlsProps = {
  game: LiveGame;
  reload: () => void;
  update: (game: LiveGame) => void;
};

type Move = { label: string; status: NextStatus };

function nextMoves(game: LiveGame): Move[] {
  const next: Move = isLastQuestion(game)
    ? { label: "Show final scores", status: "finished" }
    : { label: "Next question", status: "question" };

  switch (game.status) {
    case "lobby":
      return [{ label: "Start quiz", status: "question" }];
    case "question":
      return [{ label: "Show answer", status: "reveal" }];
    case "reveal":
      return isLastQuestion(game)
        ? [next]
        : [next, { label: "Show scores", status: "leaderboard" }];
    case "leaderboard":
      return [next];
    case "finished":
      return [];
  }
}

export function HostControls({ game, reload, update }: HostControlsProps) {
  const { moveTo, isPending, error } = useHostControls({
    game,
    reload,
    update,
  });
  const [isEnding, setIsEnding] = useState(false);

  function handleMove(event: MouseEvent, status: NextStatus) {
    if (event.detail > 1) return;
    void moveTo(status);
  }

  return (
    <div className="grid gap-4 border-t border-border pt-6">
      <div className="flex flex-wrap items-center gap-2">
        {nextMoves(game).map(({ label, status }, index) => (
          <Button
            key={index}
            variant={index === 0 ? "primary" : "outline"}
            isPending={isPending}
            onClick={(event) => handleMove(event, status)}
          >
            {label}
          </Button>
        ))}
        <Button
          variant="ghost"
          isPending={isPending}
          className="ml-auto"
          onClick={() => setIsEnding(true)}
        >
          End game
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      ) : null}
      {isEnding ? (
        <EndGameDialog
          onClose={() => setIsEnding(false)}
          onConfirm={() => {
            setIsEnding(false);
            void moveTo("finished");
          }}
        />
      ) : null}
    </div>
  );
}
