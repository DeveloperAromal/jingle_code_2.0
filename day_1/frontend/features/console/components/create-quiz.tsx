"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CONSOLE_ROUTES } from "../constant";
import { newQuiz } from "../helpers/quiz-draft";
import { useResetOnLeave } from "../hooks/use-reset-on-leave";
import { PageHeader } from "./page-header";
import { QuizEditor } from "./quiz-editor";

export function CreateQuiz() {
  const router = useRouter();
  const [draft, setDraft] = useState(() => ({ version: 0, quiz: newQuiz() }));
  const resetOnLeave = useResetOnLeave(
    useCallback(
      () =>
        setDraft(({ version }) => ({ version: version + 1, quiz: newQuiz() })),
      [],
    ),
  );

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Create quiz" />
      <QuizEditor
        key={draft.version}
        initial={draft.quiz}
        onSaved={() => {
          resetOnLeave();
          router.push(CONSOLE_ROUTES.quizzes);
        }}
      />
    </div>
  );
}
