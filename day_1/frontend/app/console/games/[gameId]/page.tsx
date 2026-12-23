import type { Metadata } from "next";
import { Suspense } from "react";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { HostGame } from "@/features/play/components/host-game";

export const metadata: Metadata = { title: "Host game" };

export default function HostGamePage({
  params,
}: PageProps<"/console/games/[gameId]">) {
  return (
    <Suspense
      fallback={
        <SignedInOnly>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </SignedInOnly>
      }
    >
      {params.then(({ gameId }) => (
        <SignedInOnly>
          <HostGame key={gameId} gameId={Number(gameId)} />
        </SignedInOnly>
      ))}
    </Suspense>
  );
}
