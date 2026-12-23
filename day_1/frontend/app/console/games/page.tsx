import type { Metadata } from "next";
import { AdminOnly } from "@/features/console/components/admin-only";
import { GameList } from "@/features/console/components/game-list";

export const metadata: Metadata = { title: "Games" };

export default function GamesPage() {
  return (
    <AdminOnly>
      <GameList />
    </AdminOnly>
  );
}
