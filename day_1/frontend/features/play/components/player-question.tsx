"use client";

import { formatNumber } from "@/features/console/helpers/format";
import { useAnswer } from "../hooks/use-answer";
import { useTimeLeft } from "../hooks/use-time-left";
import type { LiveGame, LiveQuestion } from "../types";
import { OptionList } from "./option-list";
import { QuestionHeader } from "./question-header";

type PlayerQuestionProps = {
  game: LiveGame;
  question: LiveQuestion;
  clockOffset: number;
  reload: () => void;
};

export function PlayerQuestion({
  game,
  question,
  clockOffset,
  reload,
}: PlayerQuestionProps) {
  const timeLeft = useTimeLeft(game.question_closes_at, clockOffset);
  const { chosenId, isSaved, error, choose } = useAnswer(game, reload);
  const isRevealed = game.status === "reveal";
  const isTimeUp = timeLeft === 0;

  function message() {
    if (isRevealed) {
      const answer = game.my_answer;
      if (!answer) return "You didn't answer this one.";
      return answer.is_correct
        ? `Correct! You scored ${formatNumber(answer.score ?? 0)} points.`
        : "Not this time. No points for this question.";
    }
    if (isSaved) return "Answer saved. Waiting for the result.";
    if (chosenId !== null) return "Saving your answer…";
    if (isTimeUp) return "Time's up.";
    return "Pick an answer. Faster answers score more.";
  }

  return (
    <div className="grid gap-6">
      <QuestionHeader
        game={game}
        question={question}
        timeLeft={isRevealed ? undefined : timeLeft}
      />
      <OptionList
        options={question.options}
        chosenId={chosenId}
        isRevealed={isRevealed}
        isLocked={chosenId !== null || isTimeUp}
        onChoose={(optionId) => void choose(optionId)}
      />
      <p
        role="status"
        className={
          isRevealed ? "text-lg font-semibold" : "text-sm text-muted-foreground"
        }
      >
        {message()}
      </p>
      {error && !isRevealed ? (
        <p role="alert" className="text-sm font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}
