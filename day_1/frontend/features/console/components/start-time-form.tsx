"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { setStartTime } from "../helpers/console-api";
import { errorMessage } from "../helpers/errors";
import { formatDateTime, toDateTimeInput } from "../helpers/format";
import type { Game } from "../types";

type StartTimeFormProps = {
  game: Game;
  onChange: (game: Game) => void;
};

export function StartTimeForm({ game, onChange }: StartTimeFormProps) {
  const [value, setValue] = useState(() => toDateTimeInput(game.starts_at));
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function save(startsAt: string | null) {
    if (isPending) return;

    setError(null);
    setIsPending(true);
    try {
      const updated = await setStartTime(game.id, startsAt);
      setValue(toDateTimeInput(updated.starts_at));
      onChange(updated);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setIsPending(false);
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const time = Date.parse(value);
    if (Number.isNaN(time)) {
      setError("Choose a date and time.");
    } else if (time <= Date.now()) {
      setError("Choose a time in the future.");
    } else {
      void save(new Date(time).toISOString());
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-2 border-t border-border pt-5"
    >
      <Field
        id="game-start-time"
        label="Start time (optional)"
        type="datetime-local"
        value={value}
        error={error ?? undefined}
        hint={
          game.starts_at
            ? `The quiz starts by itself: ${formatDateTime(game.starts_at)}.`
            : "Players see a countdown, and the quiz starts by itself."
        }
        onChange={(event) => {
          setValue(event.target.value);
          setError(null);
        }}
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="outline"
          isPending={isPending}
          className="flex-1"
        >
          {isPending ? "Saving…" : "Save start time"}
        </Button>
        {game.starts_at ? (
          <Button
            variant="ghost"
            isPending={isPending}
            onClick={() => void save(null)}
          >
            Remove
          </Button>
        ) : null}
      </div>
    </form>
  );
}
