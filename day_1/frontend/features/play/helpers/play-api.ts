import { backendRequest, endpoints } from "@/config/backend";
import type {
  LiveGame,
  NextStatus,
  ReplayResult,
  ReplayStart,
  ReplaySummary,
  Score,
} from "../types";

export function getGame(gameId: number) {
  return backendRequest<LiveGame>(endpoints.games.byId(gameId));
}

export function setGameStatus(gameId: number, status: NextStatus) {
  return backendRequest<LiveGame>(endpoints.games.status(gameId), {
    method: "PUT",
    body: { status },
  });
}

export function sendAnswer(gameId: number, optionId: number) {
  return backendRequest(endpoints.games.answers(gameId), {
    method: "POST",
    body: { option_id: optionId },
  });
}

export function getScores(gameId: number) {
  return backendRequest<Score[]>(endpoints.games.leaderboard(gameId));
}

export function listReplays(gameId: number) {
  return backendRequest<ReplaySummary[]>(endpoints.games.practice(gameId));
}

export function startReplay(gameId: number) {
  return backendRequest<ReplayStart>(endpoints.games.practice(gameId), {
    method: "POST",
  });
}

export function sendReplayAnswer(
  gameId: number,
  replayId: number,
  optionId: number,
) {
  return backendRequest<ReplayResult>(
    endpoints.games.practiceAnswers(gameId, replayId),
    { method: "POST", body: { option_id: optionId } },
  );
}
