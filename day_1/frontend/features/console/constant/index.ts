import { CirclePlus, Gamepad2, ListChecks, Trophy } from "lucide-react";
import type { GameStatus } from "../types";

export const CONSOLE_ROUTES = {
  create: "/console/create",
  quizzes: "/console/quizzes",
  games: "/console/games",
  leaderboard: "/console/leaderboard",
} as const;

export const CONSOLE_TABS = [
  { href: CONSOLE_ROUTES.create, label: "Create quiz", icon: CirclePlus },
  { href: CONSOLE_ROUTES.quizzes, label: "My quizzes", icon: ListChecks },
  { href: CONSOLE_ROUTES.games, label: "Games", icon: Gamepad2 },
  { href: CONSOLE_ROUTES.leaderboard, label: "Leaderboard", icon: Trophy },
] as const;

export const JOIN_PATH = "/join";

export const QUIZ_LIMITS = {
  title: 200,
  description: 2000,
  question: 1000,
  option: 500,
  minOptions: 2,
  maxOptions: 6,
  maxPoints: 100,
  maxSeconds: 3600,
} as const;

export const GAME_STATUS_LABELS: Record<GameStatus, string> = {
  lobby: "Waiting for players",
  question: "Question open",
  reveal: "Showing answer",
  leaderboard: "Showing scores",
  finished: "Finished",
};
