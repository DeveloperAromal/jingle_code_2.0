"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { formatDateTime } from "@/features/console/helpers/format";
import type { Game } from "@/features/console/types";
import { JOIN_PATH } from "../constant";
import { useGame } from "../hooks/use-game";
import { Countdown } from "./countdown";
import { JoinHeader } from "./join-header";

function describe({ status, starts_at }: Game) {
  if (status === "lobby") {
    return starts_at
      ? `The quiz starts ${formatDateTime(starts_at)}.`
      : "Waiting for the host to start.";
  }
  if (status === "finished") return "This game has finished.";
  return "The game has started.";
}

export function WaitingRoom({ gameId }: { gameId: number }) {
  const { game, error, clockOffset } = useGame(gameId);

  return (
    <>
      <JoinHeader />
      <main className="mx-auto w-full max-w-sm px-6 pt-[max(2rem,12vh)] pb-12">
        <div className="grid gap-8">
          {game ? (
            <>
              <div className="grid gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">
                  You&apos;re in
                </h1>
                <p role="status" className="text-sm text-muted-foreground">
                  {describe(game)}
                </p>
              </div>
              <dl className="grid gap-4 rounded-lg bg-accent p-5 text-accent-foreground">
                {game.status === "lobby" && game.starts_at ? (
                  <div className="grid gap-1">
                    <dt className="text-sm">Starts in</dt>
                    <dd className="text-4xl font-semibold tracking-tight tabular-nums">
                      <Countdown
                        startsAt={game.starts_at}
                        clockOffset={clockOffset}
                      />
                    </dd>
                  </div>
                ) : null}
                <div className="grid gap-1">
                  <dt className="text-sm">Quiz</dt>
                  <dd className="text-lg font-semibold break-words">
                    {game.quiz_title}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-1">
                    <dt className="text-sm">Game code</dt>
                    <dd className="text-lg font-semibold tabular-nums">
                      {game.join_code}
                    </dd>
                  </div>
                  <div className="grid gap-1">
                    <dt className="text-sm">Players</dt>
                    <dd className="text-lg font-semibold tabular-nums">
                      {game.player_count}
                    </dd>
                  </div>
                </div>
              </dl>
            </>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm font-medium">
              {error}
            </p>
          ) : null}
          {!game && !error ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : null}
          <Link
            href={JOIN_PATH}
            className={buttonStyles({ variant: "outline" })}
          >
            Join another game
          </Link>
        </div>
      </main>
    </>
  );
}
