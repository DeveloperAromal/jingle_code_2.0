import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { JOIN_PATH } from "@/features/join/constant";
import { GAME_STATUS_LABELS } from "../constant";
import { formatDate, formatNumber } from "../helpers/format";
import type { Game } from "../types";
import { DataTable } from "./data-table";

export function PlayedGames({ games }: { games: Game[] }) {
  return (
    <section className="grid grid-cols-1 gap-3">
      <h2 className="text-lg font-semibold tracking-tight">Games you played</h2>
      <DataTable
        caption="Games you played"
        rows={games}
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
            label: "Status",
            render: (game) => GAME_STATUS_LABELS[game.status],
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
              <Link
                href={`${JOIN_PATH}?game=${game.id}`}
                className={buttonStyles({ variant: "outline", size: "small" })}
              >
                {game.status === "finished" ? "Scores and replay" : "Rejoin"}
              </Link>
            ),
          },
        ]}
      />
    </section>
  );
}
