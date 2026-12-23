import { formatTimer } from "../helpers/format";
import type { LiveGame, LiveQuestion } from "../types";

type QuestionHeaderProps = {
  game: LiveGame;
  question: LiveQuestion;
  timeLeft?: number;
};

export function QuestionHeader({
  game,
  question,
  timeLeft,
}: QuestionHeaderProps) {
  const total =
    Date.parse(game.question_closes_at ?? "") -
    Date.parse(game.question_opened_at ?? "");
  const share =
    timeLeft !== undefined && total > 0 ? Math.min(1, timeLeft / total) : 0;

  return (
    <div className="grid gap-5">
      <div className="flex min-h-10 items-end justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Question {question.number} of {game.question_count}
        </p>
        {timeLeft === undefined ? null : (
          <p
            role="timer"
            aria-label="Seconds left"
            className="text-4xl leading-none font-semibold tracking-tight tabular-nums"
          >
            {formatTimer(Math.ceil(timeLeft / 1000))}
          </p>
        )}
      </div>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-border">
        <div
          className="h-full origin-left bg-primary transition-transform duration-250 ease-linear motion-reduce:transition-none"
          style={{ transform: `scaleX(${share})` }}
        />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-balance break-words md:text-3xl">
        {question.question_text}
      </h1>
    </div>
  );
}
