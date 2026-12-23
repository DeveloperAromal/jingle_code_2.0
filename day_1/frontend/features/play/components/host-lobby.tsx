"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShareDialog } from "@/features/console/components/share-dialog";
import { formatDateTime, formatNumber } from "@/features/console/helpers/format";
import { JOIN_PATH } from "@/features/join/constant";
import type { LiveGame } from "../types";
import { PlayerNames } from "./player-names";
import { StartCountdown } from "./start-countdown";

type HostLobbyProps = {
  game: LiveGame;
  clockOffset: number;
  onChange: () => void;
};

export function HostLobby({ game, clockOffset, onChange }: HostLobbyProps) {
  const [isSharing, setIsSharing] = useState(false);

  return (
    <div className="grid gap-8">
      <div className="grid gap-6 rounded-lg bg-accent p-6 text-accent-foreground sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="grid gap-2">
          <p className="text-sm break-all">
            Join at {window.location.host}
            {JOIN_PATH} with this code
          </p>
          <p className="text-5xl font-semibold tracking-widest tabular-nums md:text-6xl">
            {game.join_code}
          </p>
        </div>
        <Button variant="outline" onClick={() => setIsSharing(true)}>
          Share or set start time
        </Button>
      </div>
      {game.starts_at ? (
        <div className="grid gap-1">
          <p className="text-sm text-muted-foreground">
            Starts by itself {formatDateTime(game.starts_at)}
          </p>
          <p className="text-4xl font-semibold tracking-tight tabular-nums">
            <StartCountdown
              startsAt={game.starts_at}
              clockOffset={clockOffset}
            />
          </p>
        </div>
      ) : null}
      <div className="grid gap-3">
        <p role="status" className="font-medium">
          {game.player_count === 0
            ? "Nobody has joined yet."
            : `${formatNumber(game.player_count)} ${game.player_count === 1 ? "player" : "players"} joined`}
        </p>
        <PlayerNames gameId={game.id} playerCount={game.player_count} />
      </div>
      {isSharing ? (
        <ShareDialog
          game={game}
          isHosting
          onChange={onChange}
          onClose={() => setIsSharing(false)}
        />
      ) : null}
    </div>
  );
}
