"use client";

import { useRef, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import { sendReplayAnswer, startReplay } from "../helpers/play-api";
import type { LiveQuestion } from "../types";

type ReplayRun = {
  id: number;
  questions: LiveQuestion[];
  index: number;
  correctCount: number;
  chosenId: number | null;
  correctId: number | null;
};

export function useReplay(gameId: number) {
  const { refresh } = useAuth();
  const isBusy = useRef(false);
  const [run, setRun] = useState<ReplayRun | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function attempt(action: () => Promise<void>, undo?: () => void) {
    if (isBusy.current) return;

    isBusy.current = true;
    setIsPending(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      undo?.();
      setError(errorMessage(cause));
      if (cause instanceof BackendError && cause.status === 401) {
        await refresh();
      }
    } finally {
      isBusy.current = false;
      setIsPending(false);
    }
  }

  function start() {
    return attempt(async () => {
      const { id, questions } = await startReplay(gameId);
      if (questions.length === 0) {
        throw new Error("This quiz has no questions to replay.");
      }
      setRun({
        id,
        questions,
        index: 0,
        correctCount: 0,
        chosenId: null,
        correctId: null,
      });
    });
  }

  function choose(optionId: number) {
    if (!run || run.correctId !== null) return;

    return attempt(
      async () => {
        setRun({ ...run, chosenId: optionId });
        const result = await sendReplayAnswer(gameId, run.id, optionId);
        setRun({
          ...run,
          chosenId: optionId,
          correctId: result.correct_option_id,
          correctCount: run.correctCount + (result.is_correct ? 1 : 0),
        });
      },
      () => setRun(run),
    );
  }

  function next() {
    if (!run || isBusy.current) return;

    setError(null);
    setRun({ ...run, index: run.index + 1, chosenId: null, correctId: null });
  }

  function stop() {
    if (isBusy.current) return;

    setError(null);
    setRun(null);
  }

  return { run, isPending, error, start, choose, next, stop };
}

export type ReplayControls = ReturnType<typeof useReplay>;
