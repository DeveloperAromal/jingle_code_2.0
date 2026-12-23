"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { CONSOLE_ROUTES, GAME_STATUS_LABELS } from "../constant";
import { listGames } from "../helpers/console-api";
import { formatDate, formatDateTime, formatNumber } from "../helpers/format";
import { useResource } from "../hooks/use-resource";
import type { Game } from "../types";
import { DataTable } from "./data-table";
import { PageHeader } from "./page-header";
import { PlayedGames } from "./played-games";
import { ResourceView } from "./resource-view";
import { ShareDialog } from "./share-dialog";
import { StatusMessage } from "./status-message";

export function GameList() {
  const games = useResource(listGames);
  const [sharedGame, setSharedGame] = useState<Game | null>(null);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Games" />
      <ResourceView resource={games}>
        {(rows) => {
          const hosted = rows.filter((game) => game.is_host);
          const played = rows.filter((game) => !game.is_host);

          return rows.length === 0 ? (
            <StatusMessage
              title="No games yet"
              message="Share one of your quizzes to host a game, or join one with a code."
              action={
                <Link
                  href={CONSOLE_ROUTES.quizzes}
                  className={buttonStyles({ variant: "outline" })}
                >
                  Go to my quizzes
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-10">
              {hosted.length > 0 ? (
                <section className="grid grid-cols-1 gap-3">
                  <h2 className="text-lg font-semibold tracking-tight">
                    Games you host
                  </h2>
                  <DataTable
                    caption="Games you host"
                    rows={hosted}
                    rowKey={(game) => game.id}
                    columns={[
                      {
                        label: "Quiz",
                        render: (game) => (
                          <span className="block max-w-64 truncate font-medium">
                            {game.quiz_title}
                          </span>
                        ),
                      },
                      {
                        label: "Code",
                        render: (game) => (
                          <span className="tabular-nums">{game.join_code}</span>
                        ),
                      },
                      {
                        label: "Status",
                        render: (game) =>
                          game.status === "lobby" && game.starts_at
                            ? `Starts ${formatDateTime(game.starts_at)}`
                            : GAME_STATUS_LABELS[game.status],
                      },
                      {
                        label: "Players",
                        isNumber: true,
                        render: (game) => formatNumber(game.player_count),
                      },
                      {
                        label: "Created",
                        render: (game) => formatDate(game.created_at),
                      },
                      {
                        label: "Actions",
                        isNumber: true,
                        render: (game) => (
                          <div className="flex justify-end gap-1">
                            {game.status === "finished" ? null : (
                              <Button
                                variant="ghost"
                                size="small"
                                aria-label={`Share ${game.quiz_title}, code ${game.join_code}`}
                                onClick={() => setSharedGame(game)}
                              >
                                Share
                              </Button>
                            )}
                            <Link
                              href={`${CONSOLE_ROUTES.games}/${game.id}`}
                              className={buttonStyles({
                                variant: "outline",
                                size: "small",
                              })}
                            >
                              {game.status === "finished" ? "Results" : "Host"}
                            </Link>
                          </div>
                        ),
                      },
                    ]}
                  />
                </section>
              ) : null}
              {played.length > 0 ? <PlayedGames games={played} /> : null}
            </div>
          );
        }}
      </ResourceView>
      {sharedGame ? (
        <ShareDialog
          game={sharedGame}
          onChange={(game) => {
            setSharedGame(game);
            void games.reload();
          }}
          onClose={() => setSharedGame(null)}
        />
      ) : null}
    </div>
  );
}
