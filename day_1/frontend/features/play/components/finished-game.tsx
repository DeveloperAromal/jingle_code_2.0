"use client";

import { Button } from "@/components/ui/button";
import { formatPlace } from "../helpers/format";
import type { ReplayControls } from "../hooks/use-replay";
import type { LiveGame } from "../types";
import { PastReplays } from "./past-replays";
import { ScoreList } from "./score-list";

type FinishedGameProps = {
  game: LiveGame;
  replay: ReplayControls;
};

export function FinishedGame({ game, replay }: FinishedGameProps) {
  const { isPending, error, start } = replay;

  return (
    <>
      <ScoreList
        gameId={game.id}
        title={(mine, scores) =>
          mine
            ? `You finished ${formatPlace(mine.rank)} of ${scores.length}`
            : "Final scores"
        }
        action={
          <div className="grid w-full gap-2">
            <Button isPending={isPending} onClick={() => void start()}>
              Replay quiz
            </Button>
            <p className="text-sm text-muted-foreground">
              Replay as often as you like. Your score stays the same.
            </p>
            {error ? (
              <p role="alert" className="text-sm font-medium">
                {error}
              </p>
            ) : null}
          </div>
        }
      />
      <PastReplays gameId={game.id} questionCount={game.question_count} />
    </>
  );
}
