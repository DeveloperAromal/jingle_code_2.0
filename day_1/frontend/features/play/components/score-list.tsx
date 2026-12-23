"use client";

import { useCallback, type ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { DataTable } from "@/features/console/components/data-table";
import { ResourceView } from "@/features/console/components/resource-view";
import { formatNumber } from "@/features/console/helpers/format";
import { useResource } from "@/features/console/hooks/use-resource";
import { TOP_SCORES } from "../constant";
import { getScores } from "../helpers/play-api";
import type { Score } from "../types";

type ScoreListProps = {
  gameId: number;
  title: (mine: Score | undefined, scores: Score[]) => string;
  isComplete?: boolean;
  action?: (mine: Score | undefined, scores: Score[]) => ReactNode;
};

export function ScoreList({
  gameId,
  title,
  isComplete = false,
  action,
}: ScoreListProps) {
  const { user } = useAuth();
  const scores = useResource(useCallback(() => getScores(gameId), [gameId]));

  return (
    <ResourceView resource={scores}>
      {(all) => {
        const mine = all.find((score) => score.user_id === user?.id);
        const top = isComplete ? all : all.slice(0, TOP_SCORES);
        const rows = mine && !top.includes(mine) ? [...top, mine] : top;

        return (
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1
                role="status"
                className="text-3xl font-semibold tracking-tight break-words"
              >
                {title(mine, all)}
              </h1>
              {action?.(mine, all)}
            </div>
            {rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nobody joined this game.
              </p>
            ) : (
              <DataTable
                caption="Scores in this game"
                rows={rows}
                rowKey={(score) => score.user_id}
                isHighlighted={(score) => score.user_id === user?.id}
                columns={[
                  {
                    label: "Place",
                    render: (score) => (
                      <span className="tabular-nums">{score.rank}</span>
                    ),
                  },
                  {
                    label: "Player",
                    render: (score) => (
                      <span className="block max-w-40 truncate sm:max-w-64">
                        {score.nickname}
                        {score.user_id === user?.id ? " (you)" : ""}
                      </span>
                    ),
                  },
                  {
                    label: "Score",
                    isNumber: true,
                    render: (score) => formatNumber(score.total_score),
                  },
                ]}
              />
            )}
          </div>
        );
      }}
    </ResourceView>
  );
}
