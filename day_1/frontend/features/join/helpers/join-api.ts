import { backendRequest, endpoints } from "@/config/backend";
import type { Game } from "@/features/console/types";
import type { JoinInput } from "../types";

export function joinGame(input: JoinInput) {
  return backendRequest<Game>(endpoints.games.join, {
    method: "POST",
    body: input,
  });
}

export function getGame(gameId: number) {
  return backendRequest<Game>(endpoints.games.byId(gameId));
}
