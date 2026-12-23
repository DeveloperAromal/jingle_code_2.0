"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { CONSOLE_ROUTES } from "../constant";
import { getQuiz } from "../helpers/console-api";
import { toQuizDraft } from "../helpers/quiz-draft";
import { useResetOnLeave } from "../hooks/use-reset-on-leave";
import { useResource } from "../hooks/use-resource";
import { PageHeader } from "./page-header";
import { QuizEditor } from "./quiz-editor";
import { ResourceView } from "./resource-view";
import { StatusMessage } from "./status-message";

export function EditQuiz({ quizId }: { quizId: number }) {
  const { user } = useAuth();
  const router = useRouter();
  const quiz = useResource(useCallback(() => getQuiz(quizId), [quizId]));
  const resetOnLeave = useResetOnLeave(quiz.clear);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit quiz" />
      <ResourceView resource={quiz}>
        {(data) =>
          data.created_by === user?.id ? (
            <QuizEditor
              initial={toQuizDraft(data)}
              onSaved={() => {
                resetOnLeave();
                router.push(CONSOLE_ROUTES.quizzes);
              }}
            />
          ) : (
            <StatusMessage message="You can only edit quizzes that you created." />
          )
        }
      </ResourceView>
    </div>
  );
}
