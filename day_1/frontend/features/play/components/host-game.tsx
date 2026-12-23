"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/features/console/components/page-header";
import { StatusMessage } from "@/features/console/components/status-message";
import { CONSOLE_ROUTES } from "@/features/console/constant";
import { stepKey } from "../helpers/game";
import { hostResult } from "../helpers/result-card";
import { useGame } from "../hooks/use-game";
import type { LiveGame, Score } from "../types";
import { HostControls } from "./host-controls";
import { HostLobby } from "./host-lobby";
import { HostQuestion } from "./host-question";
import { ScoreList } from "./score-list";
import { ShareResult } from "./share-result";

function winnerTitle(scores: Score[]) {
  const winners = scores.filter((score) => score.rank === 1);
  if (winners.length === 1 && winners[0].total_score > 0) {
    return `${winners[0].nickname} wins`;
  }
  return "Final scores";
}

type CurrentStepProps = {
  game: LiveGame;
  clockOffset: number;
  reload: () => void;
};

function CurrentStep({ game, clockOffset, reload }: CurrentStepProps) {
  const { status, question } = game;

  if (status === "lobby") {
    return (
      <HostLobby game={game} clockOffset={clockOffset} onChange={reload} />
    );
  }
  if (question && (status === "question" || status === "reveal")) {
    return (
      <HostQuestion game={game} question={question} clockOffset={clockOffset} />
    );
  }

  const isFinished = status === "finished";
  return (
    <ScoreList
      key={stepKey(game)}
      gameId={game.id}
      isComplete={isFinished}
      title={(_, scores) =>
        isFinished ? winnerTitle(scores) : "Scores so far"
      }
      action={(_, scores) =>
        isFinished && scores.length > 0 ? (
          <ShareResult getCard={() => hostResult(game, scores)} />
        ) : null
      }
    />
  );
}

export function HostGame({ gameId }: { gameId: number }) {
  const { game, error, clockOffset, reload, update } = useGame(gameId);
  const backLink = (
    <Link
      href={CONSOLE_ROUTES.games}
      className={buttonStyles({ variant: "outline" })}
    >
      Back to games
    </Link>
  );

  if (!game) {
    return error ? (
      <StatusMessage message={error} action={backLink} />
    ) : (
      <p className="text-sm text-muted-foreground">Loading…</p>
    );
  }
  if (!game.is_host) {
    return (
      <StatusMessage
        message="Only the host can run this game."
        action={backLink}
      />
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-8">
      {game.status === "lobby" ? (
        <div className="-mb-8">
          <PageHeader title={game.quiz_title} />
        </div>
      ) : (
        <p className="text-sm break-words text-muted-foreground">
          {game.quiz_title}
        </p>
      )}
      <CurrentStep game={game} clockOffset={clockOffset} reload={reload} />
      {error ? (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      ) : null}
      {game.status === "finished" ? (
        <div>{backLink}</div>
      ) : (
        <HostControls game={game} reload={reload} update={update} />
      )}
    </div>
  );
}
