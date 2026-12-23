"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { TextareaField } from "@/components/ui/textarea-field";
import { QUIZ_LIMITS } from "../constant";
import { newOption } from "../helpers/quiz-draft";
import type { QuestionDraft, QuestionErrors } from "../types";

type QuestionFieldsProps = {
  number: number;
  question: QuestionDraft;
  errors?: QuestionErrors;
  onChange: (changes: Partial<QuestionDraft>) => void;
  onRemove: () => void;
};

export function QuestionFields({
  number,
  question,
  errors = {},
  onChange,
  onRemove,
}: QuestionFieldsProps) {
  const { key, options, correctKey } = question;
  const optionsErrorId = `${key}-options-error`;

  function changeOption(optionKey: string, text: string) {
    onChange({
      options: options.map((option) =>
        option.key === optionKey ? { ...option, text } : option,
      ),
    });
  }

  function removeOption(optionKey: string) {
    onChange({
      options: options.filter((option) => option.key !== optionKey),
      correctKey: correctKey === optionKey ? null : correctKey,
    });
  }

  return (
    <section
      aria-labelledby={`${key}-heading`}
      className="grid gap-5 border-t border-border pt-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={`${key}-heading`} className="font-semibold tracking-tight">
          Question {number}
        </h2>
        <Button
          variant="ghost"
          size="small"
          className="-mr-3"
          aria-label={`Remove question ${number}`}
          onClick={onRemove}
        >
          Remove
        </Button>
      </div>

      {errors.form ? (
        <p
          role="alert"
          className="rounded-md border border-foreground px-3 py-2.5 text-sm"
        >
          {errors.form}
        </p>
      ) : null}

      <TextareaField
        id={`${key}-text`}
        label="Question"
        value={question.text}
        maxLength={QUIZ_LIMITS.question}
        error={errors.text}
        onChange={(event) => onChange({ text: event.target.value })}
      />

      <fieldset
        className="grid gap-2"
        aria-describedby={errors.options ? optionsErrorId : undefined}
      >
        <legend className="mb-2 text-sm">
          <span className="font-medium">Options</span>{" "}
          <span className="text-muted-foreground">
            Select the correct one.
          </span>
        </legend>
        {options.map((option, index) => (
          <div key={option.key} className="flex items-center gap-3">
            <input
              type="radio"
              name={`${key}-correct`}
              checked={correctKey === option.key}
              aria-label={`Option ${index + 1} is correct`}
              onChange={() => onChange({ correctKey: option.key })}
              className="size-4 shrink-0 accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
            <Input
              value={option.text}
              maxLength={QUIZ_LIMITS.option}
              aria-label={`Option ${index + 1}`}
              aria-invalid={
                errors.options && !option.text.trim() ? true : undefined
              }
              onChange={(event) => changeOption(option.key, event.target.value)}
            />
            {options.length > QUIZ_LIMITS.minOptions ? (
              <Button
                variant="ghost"
                size="small"
                aria-label={`Remove option ${index + 1}`}
                onClick={() => removeOption(option.key)}
              >
                Remove
              </Button>
            ) : null}
          </div>
        ))}
        {errors.options ? (
          <p id={optionsErrorId} className="text-sm font-medium">
            {errors.options}
          </p>
        ) : null}
        {options.length < QUIZ_LIMITS.maxOptions ? (
          <Button
            variant="ghost"
            size="small"
            className="ml-4 justify-self-start"
            onClick={() => onChange({ options: [...options, newOption()] })}
          >
            Add option
          </Button>
        ) : null}
      </fieldset>

      <div className="grid items-start gap-5 sm:grid-cols-2">
        <Field
          id={`${key}-points`}
          label="Points"
          type="number"
          inputMode="numeric"
          min={1}
          max={QUIZ_LIMITS.maxPoints}
          value={question.points}
          error={errors.points}
          onChange={(event) => onChange({ points: event.target.value })}
        />
        <Field
          id={`${key}-seconds`}
          label="Time limit in seconds"
          type="number"
          inputMode="numeric"
          min={1}
          max={QUIZ_LIMITS.maxSeconds}
          value={question.seconds}
          error={errors.seconds}
          onChange={(event) => onChange({ seconds: event.target.value })}
        />
      </div>
    </section>
  );
}
