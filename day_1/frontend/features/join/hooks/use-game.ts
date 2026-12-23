"use client";

import { useEffect, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import type { Game } from "@/features/console/types";
import { GAME_REFRESH_MS } from "../constant";
import { getGame } from "../helpers/join-api";

type GameState = {
  game: Game | null;
  error: string | null;
  clockOffset: number;
};

export function useGame(gameId: number) {
  const { refresh } = useAuth();
  const [state, setState] = useState<GameState>({
    game: null,
    error: null,
    clockOffset: 0,
  });

  useEffect(() => {
    let isActive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      let isDone = false;

      try {
        const game = await getGame(gameId);
        if (!isActive) return;
        setState({
          game,
          error: null,
          clockOffset: Date.parse(game.server_time) - Date.now(),
        });
        isDone = game.status === "finished";
      } catch (error) {
        if (!isActive) return;
        const status = error instanceof BackendError ? error.status : 0;
        if (status === 401) {
          await refresh();
          return;
        }
        isDone = status === 404;
        setState((current) => ({
          ...current,
          game: isDone ? null : current.game,
          error: errorMessage(error),
        }));
      }

      if (!isDone) timer = setTimeout(load, GAME_REFRESH_MS);
    }

    void load();
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [gameId, refresh]);

  return state;
}
