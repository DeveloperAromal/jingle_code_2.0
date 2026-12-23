"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { CONSOLE_ROUTES } from "../constant";
import { listQuizzes, setPublished, shareQuiz } from "../helpers/console-api";
import { errorMessage } from "../helpers/errors";
import { formatDate } from "../helpers/format";
import { useResource } from "../hooks/use-resource";
import type { Game, Quiz } from "../types";
import { DeleteQuizDialog } from "./delete-quiz-dialog";
import { PageHeader } from "./page-header";
import { ResourceView } from "./resource-view";
import { ShareDialog } from "./share-dialog";
import { StatusMessage } from "./status-message";

type RowState = { quizId: number; error: string | null };

export function QuizList() {
  const { user } = useAuth();
  const quizzes = useResource(listQuizzes);
  const [row, setRow] = useState<RowState | null>(null);
  const [sharedGame, setSharedGame] = useState<Game | null>(null);
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);
  const isBusy = row !== null && row.error === null;

  async function run(quizId: number, action: () => Promise<void>) {
    if (isBusy) return;

    setRow({ quizId, error: null });
    try {
      await action();
      setRow(null);
    } catch (error) {
      setRow({ quizId, error: errorMessage(error) });
    }
  }

  const share = (quiz: Quiz) =>
    run(quiz.id, async () => {
      setSharedGame(await shareQuiz(quiz.id));
      await quizzes.reload();
    });

  const togglePublished = (quiz: Quiz) =>
    run(quiz.id, async () => {
      await setPublished(quiz, !quiz.is_published);
      await quizzes.reload();
    });

  const createLink = (
    <Link href={CONSOLE_ROUTES.create} className={buttonStyles()}>
      Create quiz
    </Link>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="My quizzes" action={createLink} />
      <ResourceView resource={quizzes}>
        {(all) => {
          const mine = all.filter((quiz) => quiz.created_by === user?.id);

          if (mine.length === 0) {
            return (
              <StatusMessage
                title="No quizzes yet"
                message="Create a quiz, add your questions, then share it with players."
              />
            );
          }

          return (
            <ul className="divide-y divide-border border-y border-border">
              {mine.map((quiz) => (
                <li
                  key={quiz.id}
                  className="grid gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
                >
                  <div className="grid min-w-0 gap-1">
                    <Link
                      href={`${CONSOLE_ROUTES.quizzes}/${quiz.id}`}
                      className="justify-self-start rounded-sm font-medium break-words underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {quiz.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      <span
                        className={
                          quiz.is_published ? "font-medium text-primary" : ""
                        }
                      >
                        {quiz.is_published ? "Published" : "Draft"}
                      </span>
                      , created{" "}
                      {formatDate(quiz.created_at)}
                    </p>
                  </div>
                  <div className="-ml-3 flex flex-wrap gap-1 lg:ml-0">
                    <Button
                      variant="ghost"
                      size="small"
                      isPending={isBusy}
                      onClick={() => togglePublished(quiz)}
                    >
                      {quiz.is_published ? "Unpublish" : "Publish"}
                    </Button>
                    <Link
                      href={`${CONSOLE_ROUTES.quizzes}/${quiz.id}`}
                      className={buttonStyles({
                        variant: "ghost",
                        size: "small",
                      })}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="ghost"
                      size="small"
                      isPending={isBusy}
                      onClick={() => {
                        if (!isBusy) setQuizToDelete(quiz);
                      }}
                    >
                      Delete
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      isPending={isBusy}
                      onClick={() => share(quiz)}
                    >
                      Share
                    </Button>
                  </div>
                  {row?.quizId === quiz.id && row.error ? (
                    <p
                      role="alert"
                      className="text-sm font-medium lg:col-span-2"
                    >
                      {row.error}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          );
        }}
      </ResourceView>
      {sharedGame ? (
        <ShareDialog
          game={sharedGame}
          onChange={setSharedGame}
          onClose={() => setSharedGame(null)}
        />
      ) : null}
      {quizToDelete ? (
        <DeleteQuizDialog
          quiz={quizToDelete}
          onClose={() => setQuizToDelete(null)}
          onDeleted={() => {
            setQuizToDelete(null);
            void quizzes.reload();
          }}
        />
      ) : null}
    </div>
  );
}
