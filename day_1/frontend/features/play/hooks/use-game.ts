"use client";

import { useCallback, useEffect, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import { GAME_REFRESH_MS } from "../constant";
import { getGame } from "../helpers/play-api";
import type { LiveGame } from "../types";

type GameState = {
  game: LiveGame | null;
  error: string | null;
  clockOffset: number;
};

function loaded(game: LiveGame): GameState {
  return {
    game,
    error: null,
    clockOffset: Date.parse(game.server_time) - Date.now(),
  };
}

export function useGame(gameId: number) {
  const { refresh } = useAuth();
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<GameState>({
    game: null,
    error: null,
    clockOffset: 0,
  });

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  const update = useCallback(
    (game: LiveGame) => {
      setState(loaded(game));
      reload();
    },
    [reload],
  );

  useEffect(() => {
    let isActive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      let isDone = false;

      try {
        const game = await getGame(gameId);
        if (!isActive) return;
        setState(loaded(game));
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
  }, [gameId, refresh, version]);

  return { ...state, reload, update };
}
