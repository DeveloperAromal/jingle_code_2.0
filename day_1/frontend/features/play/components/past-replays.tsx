"use client";

import { useCallback } from "react";
import { formatDateTime } from "@/features/console/helpers/format";
import { useResource } from "@/features/console/hooks/use-resource";
import { RECENT_REPLAYS } from "../constant";
import { listReplays } from "../helpers/play-api";

type PastReplaysProps = {
  gameId: number;
  questionCount: number;
};

export function PastReplays({ gameId, questionCount }: PastReplaysProps) {
  const { data } = useResource(
    useCallback(() => listReplays(gameId), [gameId]),
  );
  const finished = (data ?? [])
    .filter((replay) => replay.answered >= questionCount)
    .slice(0, RECENT_REPLAYS);

  if (finished.length === 0) return null;
  return (
    <section className="grid gap-2">
      <h2 className="font-medium">Your latest replays</h2>
      <ul className="divide-y divide-border border-y border-border text-sm">
        {finished.map((replay) => (
          <li key={replay.id} className="flex justify-between gap-4 py-3">
            <span className="tabular-nums">
              {replay.correct} of {replay.answered} right
            </span>
            <span className="text-muted-foreground">
              {formatDateTime(replay.started_at)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
