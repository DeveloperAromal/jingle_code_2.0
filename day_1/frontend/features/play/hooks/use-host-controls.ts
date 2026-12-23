"use client";

import { useRef, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import { stepKey } from "../helpers/game";
import { setGameStatus } from "../helpers/play-api";
import type { LiveGame, NextStatus } from "../types";

type HostControls = {
  game: LiveGame;
  reload: () => void;
  update: (game: LiveGame) => void;
};

export function useHostControls({ game, reload, update }: HostControls) {
  const { refresh } = useAuth();
  const isMoving = useRef(false);
  const [isPending, setIsPending] = useState(false);
  const [failure, setFailure] = useState({ step: "", message: "" });
  const step = stepKey(game);

  async function moveTo(status: NextStatus) {
    if (isMoving.current) return;

    isMoving.current = true;
    setIsPending(true);
    setFailure({ step: "", message: "" });
    try {
      update(await setGameStatus(game.id, status));
    } catch (cause) {
      setFailure({ step, message: errorMessage(cause) });
      if (cause instanceof BackendError && cause.status === 401) {
        await refresh();
      }
      reload();
    } finally {
      isMoving.current = false;
      setIsPending(false);
    }
  }

  return {
    moveTo,
    isPending,
    error: failure.step === step ? failure.message : null,
  };
}
