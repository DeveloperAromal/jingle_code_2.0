import type { Metadata } from "next";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { GameList } from "@/features/console/components/game-list";

export const metadata: Metadata = { title: "Games" };

export default function GamesPage() {
  return (
    <SignedInOnly>
      <GameList />
    </SignedInOnly>
  );
}
