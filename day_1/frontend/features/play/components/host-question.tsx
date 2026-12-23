"use client";

import { useTimeLeft } from "../hooks/use-time-left";
import type { LiveGame, LiveQuestion } from "../types";
import { OptionList } from "./option-list";
import { QuestionHeader } from "./question-header";

type HostQuestionProps = {
  game: LiveGame;
  question: LiveQuestion;
  clockOffset: number;
};

export function HostQuestion({
  game,
  question,
  clockOffset,
}: HostQuestionProps) {
  const timeLeft = useTimeLeft(game.question_closes_at, clockOffset);
  const isRevealed = game.status === "reveal";

  return (
    <div className="grid gap-6">
      <QuestionHeader
        game={game}
        question={question}
        timeLeft={isRevealed ? undefined : timeLeft}
      />
      <OptionList options={question.options} isRevealed={isRevealed} />
      <p className="text-sm text-muted-foreground tabular-nums">
        {game.answer_count} of {game.player_count} answered
      </p>
    </div>
  );
}
