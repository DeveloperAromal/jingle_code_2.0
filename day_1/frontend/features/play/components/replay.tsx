"use client";

import { Button } from "@/components/ui/button";
import type { ReplayControls } from "../hooks/use-replay";
import { OptionList } from "./option-list";

export function Replay({ replay }: { replay: ReplayControls }) {
  const { run, isPending, error, start, choose, next, stop } = replay;
  if (!run) return null;

  const total = run.questions.length;
  const question = run.questions[run.index];
  const errorText = error ? (
    <p role="alert" className="text-sm font-medium">
      {error}
    </p>
  ) : null;

  if (!question) {
    return (
      <div className="grid gap-6">
        <div className="grid gap-2">
          <h1
            role="status"
            className="text-3xl font-semibold tracking-tight"
          >
            You got {run.correctCount} of {total} right
          </h1>
          <p className="text-sm text-muted-foreground">
            This was a replay, so your score in the game stays the same.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button isPending={isPending} onClick={() => void start()}>
            Replay again
          </Button>
          <Button variant="outline" isPending={isPending} onClick={stop}>
            Back to final scores
          </Button>
        </div>
        {errorText}
      </div>
    );
  }

  const isRevealed = run.correctId !== null;
  const isLast = run.index === total - 1;

  function message() {
    if (isRevealed) {
      return run?.chosenId === run?.correctId ? "Correct!" : "Not this time.";
    }
    if (run?.chosenId != null) return "Checking your answer…";
    return "Pick an answer. There's no time limit.";
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-5">
        <div className="flex min-h-10 items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Replay, question {run.index + 1} of {total}
          </p>
          <Button
            variant="ghost"
            size="small"
            isPending={isPending}
            onClick={stop}
          >
            Stop replay
          </Button>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance break-words md:text-3xl">
          {question.question_text}
        </h1>
      </div>
      <OptionList
        key={question.id}
        options={question.options.map((option) => ({
          ...option,
          is_correct: isRevealed ? option.id === run.correctId : undefined,
        }))}
        chosenId={run.chosenId}
        isRevealed={isRevealed}
        isLocked={isPending}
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
      {errorText}
      {isRevealed ? (
        <Button autoFocus className="justify-self-start" onClick={next}>
          {isLast ? "See your result" : "Next question"}
        </Button>
      ) : null}
      {error && !isRevealed ? (
        <Button
          variant="outline"
          className="justify-self-start"
          onClick={next}
        >
          Skip this question
        </Button>
      ) : null}
    </div>
  );
}
