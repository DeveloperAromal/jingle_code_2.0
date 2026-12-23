"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { readJoinCode } from "../helpers/join-code";
import { JoinForm } from "./join-form";
import { WaitingRoom } from "./waiting-room";

function CurrentView() {
  const { user } = useAuth();
  const params = useSearchParams();
  const gameId = Number(params.get("game"));
  const code = readJoinCode(params);

  if (user && Number.isSafeInteger(gameId) && gameId > 0) {
    return <WaitingRoom key={gameId} gameId={gameId} />;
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
