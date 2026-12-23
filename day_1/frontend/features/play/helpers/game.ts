import type { LiveGame } from "../types";

export function stepKey({ status, question }: LiveGame) {
  return `${status}-${question?.id ?? 0}`;
}

export function isLastQuestion({ question, question_count }: LiveGame) {
  return question !== undefined && question.number >= question_count;
}
