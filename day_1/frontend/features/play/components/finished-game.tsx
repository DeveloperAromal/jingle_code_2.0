"use client";

import { Button } from "@/components/ui/button";
import { formatNumber } from "@/features/console/helpers/format";
import { formatPlace } from "../helpers/format";
import { playerResult } from "../helpers/result-card";
import type { ReplayControls } from "../hooks/use-replay";
import type { LiveGame } from "../types";
import { PastReplays } from "./past-replays";
import { ScoreList } from "./score-list";
import { ShareResult } from "./share-result";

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
            ? `You finished ${formatPlace(mine.rank)} of ${formatNumber(scores.length)}`
            : "Final scores"
        }
        action={(mine, scores) => (
          <div className="grid w-full gap-2">
            <Button isPending={isPending} onClick={() => void start()}>
              Replay quiz
            </Button>
            {mine ? (
              <ShareResult getCard={() => playerResult(game, mine, scores)} />
            ) : null}
            <p className="text-sm text-muted-foreground">
              Replay as often as you like. Your score stays the same.
            </p>
            {error ? (
              <p role="alert" className="text-sm font-medium">
                {error}
              </p>
            ) : null}
          </div>
        )}
      />
      <PastReplays gameId={game.id} questionCount={game.question_count} />
    </>
  );
}
