"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { JoinHeader } from "@/features/join/components/join-header";
import { JOIN_PATH } from "@/features/join/constant";
import { formatNumber } from "@/features/console/helpers/format";
import { formatPlace } from "../helpers/format";
import { stepKey } from "../helpers/game";
import { useGame } from "../hooks/use-game";
import { useReplay } from "../hooks/use-replay";
import type { LiveGame } from "../types";
import { FinishedGame } from "./finished-game";
import { PlayerQuestion } from "./player-question";
import { Replay } from "./replay";
import { ScoreList } from "./score-list";
import { WaitingRoom } from "./waiting-room";

type CurrentStepProps = {
  game: LiveGame;
  clockOffset: number;
  reload: () => void;
};

function CurrentStep({ game, clockOffset, reload }: CurrentStepProps) {
  const { status, question } = game;

  if (status === "lobby") {
    return <WaitingRoom game={game} clockOffset={clockOffset} />;
  }
  if (question && (status === "question" || status === "reveal")) {
    return (
      <PlayerQuestion
        key={question.id}
        game={game}
        question={question}
        clockOffset={clockOffset}
        reload={reload}
      />
    );
  }

  return (
    <ScoreList
      key={stepKey(game)}
      gameId={game.id}
      title={(mine, scores) =>
        mine
          ? `You're ${formatPlace(mine.rank)} of ${formatNumber(scores.length)}`
          : "Scores so far"
      }
    />
  );
}

export function PlayerGame({ gameId }: { gameId: number }) {
  const { game, error, clockOffset, reload } = useGame(gameId);
  const replay = useReplay(gameId);
  const isFinished = game?.status === "finished";
  const isReplaying = isFinished && replay.run !== null;
  const isPlaying =
    isReplaying || (game !== null && game.status !== "lobby" && !isFinished);
  const isWide = isPlaying && game.status !== "leaderboard";

  return (
    <>
      <JoinHeader />
      <main
        className={`mx-auto w-full px-6 pb-12 ${isWide ? "max-w-3xl pt-4 md:pt-12" : "max-w-sm pt-[max(2rem,12vh)]"}`}
      >
        <div className="grid gap-8">
          {isReplaying ? <Replay replay={replay} /> : null}
          {isFinished && !isReplaying ? (
            <FinishedGame game={game} replay={replay} />
          ) : null}
          {game && !isFinished ? (
            <CurrentStep
              game={game}
              clockOffset={clockOffset}
              reload={reload}
            />
          ) : null}
          {error ? (
            <p role="alert" className="text-sm font-medium">
              {error}
            </p>
          ) : null}
          {!game && !error ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : null}
          {isPlaying ? null : (
            <Link
              href={JOIN_PATH}
              className={buttonStyles({ variant: "outline" })}
            >
              Join another game
            </Link>
          )}
        </div>
      </main>
    </>
  );
}
