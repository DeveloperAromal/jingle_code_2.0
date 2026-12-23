"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteQuiz } from "../helpers/console-api";
import { errorMessage } from "../helpers/errors";
import type { Quiz } from "../types";

type DeleteQuizDialogProps = {
  quiz: Quiz;
  onClose: () => void;
  onDeleted: () => void;
};

export function DeleteQuizDialog({
  quiz,
  onClose,
  onDeleted,
}: DeleteQuizDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (isPending) return;

    setError(null);
    setIsPending(true);
    try {
      await deleteQuiz(quiz.id);
      onDeleted();
    } catch (cause) {
      setError(errorMessage(cause));
      setIsPending(false);
    }
  }

  return (
    <Dialog title={`Delete ${quiz.title}?`} onClose={onClose}>
      <p className="text-sm text-muted-foreground">
        This also deletes its questions, games and scores. You can&apos;t undo
        it.
      </p>
      <div role="alert" className="text-sm font-medium empty:hidden">
        {error}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onClose}>
          Keep quiz
        </Button>
        <Button variant="danger" isPending={isPending} onClick={handleDelete}>
          {isPending ? "Deleting…" : "Delete quiz"}
        </Button>
      </div>
    </Dialog>
  );
}
