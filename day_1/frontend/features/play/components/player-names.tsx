"use client";

import { useCallback } from "react";
import { useResource } from "@/features/console/hooks/use-resource";
import { getScores } from "../helpers/play-api";

type PlayerNamesProps = {
  gameId: number;
  playerCount: number;
};

export function PlayerNames({ gameId, playerCount }: PlayerNamesProps) {
  const { data } = useResource(
    useCallback(() => getScores(gameId), [gameId]),
    playerCount,
  );

  if (!data?.length) return null;
  return (
    <ul aria-label="Players" className="flex flex-wrap gap-2">
      {data.map((player) => (
        <li
          key={player.user_id}
          className="max-w-full truncate rounded-md bg-muted px-3 py-1.5 text-sm font-medium"
        >
          {player.nickname}
        </li>
      ))}
    </ul>
  );
}
