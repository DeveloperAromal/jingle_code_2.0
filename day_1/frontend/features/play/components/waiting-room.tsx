import { formatDateTime } from "@/features/console/helpers/format";
import type { LiveGame } from "../types";
import { StartCountdown } from "./start-countdown";

type WaitingRoomProps = {
  game: LiveGame;
  clockOffset: number;
};

export function WaitingRoom({ game, clockOffset }: WaitingRoomProps) {
  return (
    <>
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          You&apos;re in
        </h1>
        <p role="status" className="text-sm text-muted-foreground">
          {game.starts_at
            ? `The quiz starts ${formatDateTime(game.starts_at)}.`
            : "Waiting for the host to start."}
        </p>
      </div>
      <dl className="grid gap-4 rounded-lg bg-accent p-5 text-accent-foreground">
        {game.starts_at ? (
          <div className="grid gap-1">
            <dt className="text-sm">Starts in</dt>
            <dd className="text-4xl font-semibold tracking-tight tabular-nums">
              <StartCountdown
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
  );
}
