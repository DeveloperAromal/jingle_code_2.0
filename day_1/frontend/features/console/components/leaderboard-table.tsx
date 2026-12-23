"use client";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { getLeaderboard } from "../helpers/console-api";
import { formatNumber } from "../helpers/format";
import { useResource } from "../hooks/use-resource";
import { DataTable } from "./data-table";
import { PageHeader } from "./page-header";
import { ResourceView } from "./resource-view";
import { StatusMessage } from "./status-message";

export function LeaderboardTable() {
  const { user } = useAuth();
  const leaderboard = useResource(getLeaderboard);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Leaderboard" />
      <ResourceView resource={leaderboard}>
        {({ players }) =>
          players.length === 0 ? (
            <StatusMessage
              title="No scores yet"
              message="Players appear here after their first finished game."
            />
          ) : (
            <DataTable
              caption="Top players across all finished games"
              rows={players}
              rowKey={(player) => player.user_id}
              isHighlighted={(player) => player.user_id === user?.id}
              columns={[
                {
                  label: "Rank",
                  render: (player) => (
                    <span className="tabular-nums">{player.rank}</span>
                  ),
                },
                {
                  label: "Player",
                  render: (player) => (
                    <span className="block max-w-64 truncate">
                      {player.nickname}
                      {player.user_id === user?.id ? " (you)" : ""}
                    </span>
                  ),
                },
                {
                  label: "Games",
                  isNumber: true,
                  render: (player) => formatNumber(player.games_played),
                },
                {
                  label: "Score",
                  isNumber: true,
                  render: (player) => formatNumber(player.total_score),
                },
              ]}
            />
          )
        }
      </ResourceView>
    </div>
  );
}
