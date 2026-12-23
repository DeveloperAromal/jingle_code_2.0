import type { Game, GameStatus } from "@/features/console/types";

export type LiveOption = {
  id: number;
  option_text: string;
  is_correct?: boolean;
};

export type LiveQuestion = {
  id: number;
  number: number;
  question_text: string;
  points: number;
  time_limit_sec: number;
  options: LiveOption[];
};

export type MyAnswer = {
  option_id: number;
  is_correct?: boolean;
  score?: number;
};

export type LiveGame = Game & {
  answer_count: number;
  question_opened_at: string | null;
  question_closes_at: string | null;
  question?: LiveQuestion;
  my_answer?: MyAnswer;
};

export type NextStatus = Exclude<GameStatus, "lobby">;

export type Score = {
  user_id: number;
  nickname: string;
  total_score: number;
  rank: number;
};

export type ReplaySummary = {
  id: number;
  started_at: string;
  answered: number;
  correct: number;
};

export type ReplayStart = ReplaySummary & {
  questions: LiveQuestion[];
};

export type ReplayResult = {
  question_id: number;
  is_correct: boolean;
  correct_option_id: number;
};

export type ResultCard = {
  quizTitle: string;
  headline: string;
  detail: string;
  post: string;
  bars: { score: number; isHighlighted: boolean }[];
};
