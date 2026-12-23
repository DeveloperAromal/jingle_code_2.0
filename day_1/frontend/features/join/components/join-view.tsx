"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PlayerGame } from "@/features/play/components/player-game";
import { readJoinCode } from "../helpers/join-code";
import { JoinForm } from "./join-form";

function CurrentView() {
  const { user } = useAuth();
  const params = useSearchParams();
  const gameId = Number(params.get("game"));
  const code = readJoinCode(params);

  if (user && Number.isSafeInteger(gameId) && gameId > 0) {
    return <PlayerGame key={gameId} gameId={gameId} />;
  }
  return <JoinForm key={code} initialCode={code} />;
}

export function JoinView() {
  return (
    <Suspense fallback={<JoinForm />}>
      <CurrentView />
    </Suspense>
  );
}
