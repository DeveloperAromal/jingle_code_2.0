"use client";

import { useEffect, useRef, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { TextareaField } from "@/components/ui/textarea-field";
import { QUIZ_LIMITS } from "../constant";
import { useQuizEditor } from "../hooks/use-quiz-editor";
import type { QuizDraft } from "../types";
import { QuestionFields } from "./question-fields";

type QuizEditorProps = {
  initial: QuizDraft;
  onSaved: () => void;
};

export function QuizEditor({ initial, onSaved }: QuizEditorProps) {
  const editor = useQuizEditor(initial, onSaved);
  const { draft, errors, isSaving } = editor;
  const formRef = useRef<HTMLFormElement>(null);
  const shouldShowError = useRef(false);

  useEffect(() => {
    if (!shouldShowError.current || isSaving) return;

    shouldShowError.current = false;
    const target = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"], [role="alert"], fieldset[aria-describedby] input',
    );
    target?.scrollIntoView({ block: "center" });
    target?.focus({ preventScroll: true });
  }, [errors, isSaving]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    shouldShowError.current = true;
    const isSaved = await editor.save();
    if (isSaved) shouldShowError.current = false;
  }

  return (
    <form ref={formRef} noValidate method="post" onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className="grid min-w-0 gap-8">
        <legend className="sr-only">Quiz</legend>
        <div className="grid gap-5">
          <Field
            id="quiz-title"
            label="Title"
            value={draft.title}
            maxLength={QUIZ_LIMITS.title}
            autoComplete="off"
            error={errors.title}
            onChange={(event) =>
              editor.changeDetails({ title: event.target.value })
            }
          />
          <TextareaField
            id="quiz-description"
            label="Description (optional)"
            value={draft.description}
            maxLength={QUIZ_LIMITS.description}
            onChange={(event) =>
              editor.changeDetails({ description: event.target.value })
            }
          />
        </div>

        {draft.questions.map((question, index) => (
          <QuestionFields
            key={question.key}
            number={index + 1}
            question={question}
            errors={errors.questions[question.key]}
            onChange={(changes) => editor.changeQuestion(question.key, changes)}
            onRemove={() => editor.removeQuestion(question.key)}
          />
        ))}

        {errors.form ? (
          <p
            role="alert"
            className="rounded-md border border-foreground px-3 py-2.5 text-sm"
          >
            {errors.form}
          </p>
        ) : null}
      </fieldset>

      <div className="sticky bottom-0 mt-8 flex justify-between gap-3 border-t border-border bg-background py-4">
        <Button
          variant="outline"
          isPending={isSaving}
          onClick={() => {
            if (!isSaving) editor.addQuestion();
          }}
        >
          Add question
        </Button>
        <Button type="submit" isPending={isSaving}>
          {isSaving ? "Saving…" : "Save quiz"}
        </Button>
      </div>
    </form>
  );
}
