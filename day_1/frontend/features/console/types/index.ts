export type Quiz = {
  id: number;
  created_by: number;
  title: string;
  description: string | null;
  is_published: boolean;
  created_at: string;
};

export type QuizInput = {
  title: string;
  description: string | null;
};

export type Option = {
  id: number;
  option_text: string;
  is_correct: boolean;
  position: number;
};

export type Question = {
  id: number;
  quiz_id: number;
  question_text: string;
  position: number;
  points: number;
  time_limit_sec: number;
  options: Option[];
};

export type QuestionInput = {
  question_text: string;
  points: number;
  time_limit_sec: number;
  options: { option_text: string; is_correct: boolean }[];
};

export type QuizDetail = Quiz & {
  questions?: Question[];
};

export type GameStatus =
  | "lobby"
  | "question"
  | "reveal"
  | "leaderboard"
  | "finished";

export type Game = {
  id: number;
  quiz_id: number;
  quiz_title: string;
  join_code: string;
  status: GameStatus;
  is_host: boolean;
  player_count: number;
  question_count: number;
  starts_at: string | null;
  created_at: string;
  server_time: string;
};

export type LeaderboardEntry = {
  rank: number;
  user_id: number;
  nickname: string;
  total_score: number;
  games_played: number;
};

export type Leaderboard = {
  players: LeaderboardEntry[];
  me: LeaderboardEntry | null;
};

export type OptionDraft = {
  key: string;
  text: string;
};

export type QuestionDraft = {
  key: string;
  id: number | null;
  text: string;
  points: string;
  seconds: string;
  options: OptionDraft[];
  correctKey: string | null;
  isChanged: boolean;
};

export type QuizDraft = {
  id: number | null;
  title: string;
  description: string;
  questions: QuestionDraft[];
  removed: QuestionDraft[];
  isChanged: boolean;
};

export type QuestionErrors = {
  text?: string;
  points?: string;
  seconds?: string;
  options?: string;
  form?: string;
};

export type QuizErrors = {
  title?: string;
  form?: string;
  questions: Record<string, QuestionErrors>;
};
