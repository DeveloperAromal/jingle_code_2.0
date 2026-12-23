"use client";

import { useRef, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import { sendAnswer } from "../helpers/play-api";
import type { LiveGame } from "../types";

export function useAnswer(game: LiveGame, reload: () => void) {
  const { refresh } = useAuth();
  const isSending = useRef(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedId = game.my_answer?.option_id;

  async function choose(optionId: number) {
    if (isSending.current || isSaved || savedId !== undefined) return;

    isSending.current = true;
    setChoice(optionId);
    setError(null);
    try {
      await sendAnswer(game.id, optionId);
      setIsSaved(true);
    } catch (cause) {
      setChoice(null);
      setError(errorMessage(cause));
      if (cause instanceof BackendError && cause.status === 401) {
        await refresh();
      }
    } finally {
      isSending.current = false;
      reload();
    }
  }

  return {
    chosenId: savedId ?? choice,
    isSaved: isSaved || savedId !== undefined,
    error: savedId === undefined ? error : null,
    choose,
  };
}
