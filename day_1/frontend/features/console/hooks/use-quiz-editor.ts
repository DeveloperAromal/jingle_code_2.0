"use client";

import { useEffect, useRef, useState } from "react";
import { BackendError } from "@/config/backend";
import {
  createQuestion,
  createQuiz,
  deleteQuestion,
  getQuiz,
  updateQuestion,
  updateQuiz,
} from "../helpers/console-api";
import { errorMessage } from "../helpers/errors";
import {
  newQuestion,
  toQuestionInput,
  toQuizInput,
  validateQuiz,
} from "../helpers/quiz-draft";
import type { QuestionDraft, QuizDraft, QuizErrors } from "../types";

const NO_ERRORS: QuizErrors = { questions: {} };

export function useQuizEditor(initial: QuizDraft, onSaved: () => void) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<QuizErrors>(NO_ERRORS);
  const [isSaving, setIsSaving] = useState(false);
  const isBusy = useRef(false);

  const hasChanges =
    draft.isChanged ||
    draft.removed.length > 0 ||
    draft.questions.some(
      (question) =>
        question.isChanged &&
        (question.id !== null ||
          question.text !== "" ||
          question.options.some((option) => option.text !== "")),
    );

  useEffect(() => {
    if (!hasChanges) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  function changeDetails(
    changes: Partial<Pick<QuizDraft, "title" | "description">>,
  ) {
    setDraft((current) => ({ ...current, ...changes, isChanged: true }));
    setErrors((current) => ({ ...current, title: undefined }));
  }

  function changeQuestion(key: string, changes: Partial<QuestionDraft>) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.map((question) =>
        question.key === key
          ? { ...question, ...changes, isChanged: true }
          : question,
      ),
    }));
    setErrors((current) => ({
      ...current,
      questions: { ...current.questions, [key]: {} },
    }));
  }

  function addQuestion() {
    setDraft((current) => ({
      ...current,
      questions: [...current.questions, newQuestion()],
    }));
  }

  function removeQuestion(key: string) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.filter((question) => question.key !== key),
      removed: [
        ...current.removed,
        ...current.questions.filter(
          (question) => question.key === key && question.id !== null,
        ),
      ],
    }));
  }

  async function saveDetails(): Promise<number> {
    const input = toQuizInput(draft);

    if (draft.id === null) {
      const quiz = await createQuiz(input);
      setDraft((current) => ({ ...current, id: quiz.id, isChanged: false }));
      return quiz.id;
    }

    if (draft.isChanged) {
      const latest = await getQuiz(draft.id);
      await updateQuiz(draft.id, {
        ...input,
        is_published: latest.is_published,
      });
      setDraft((current) => ({ ...current, isChanged: false }));
    }
    return draft.id;
  }

  async function saveRemoved(quizId: number, question: QuestionDraft) {
    try {
      if (question.id !== null) await deleteQuestion(quizId, question.id);
    } catch (error) {
      const isGone = error instanceof BackendError && error.status === 404;
      if (!isGone) {
        setDraft((current) => ({
          ...current,
          questions: [...current.questions, question],
          removed: current.removed.filter(({ key }) => key !== question.key),
        }));
        throw error;
      }
    }
    setDraft((current) => ({
      ...current,
      removed: current.removed.filter(({ key }) => key !== question.key),
    }));
  }

  async function saveQuestion(quizId: number, question: QuestionDraft) {
    if (!question.isChanged) return;

    const input = toQuestionInput(question);
    const saved =
      question.id === null
        ? await createQuestion(quizId, input)
        : await updateQuestion(quizId, question.id, input);

    setDraft((current) => ({
      ...current,
      questions: current.questions.map((item) =>
        item.key === question.key
          ? { ...item, id: saved.id, isChanged: false }
          : item,
      ),
    }));
  }

  async function save() {
    if (isBusy.current) return false;

    const invalid = validateQuiz(draft);
    setErrors(invalid ?? NO_ERRORS);
    if (invalid) return false;

    isBusy.current = true;
    setIsSaving(true);

    let failedKey: string | null = null;
    try {
      const quizId = await saveDetails();
      for (const question of draft.removed) {
        failedKey = question.key;
        await saveRemoved(quizId, question);
      }
      for (const question of draft.questions) {
        failedKey = question.key;
        await saveQuestion(quizId, question);
      }
      onSaved();
      return true;
    } catch (error) {
      const message = errorMessage(error);
      setErrors(
        failedKey
          ? { questions: { [failedKey]: { form: message } } }
          : { form: message, questions: {} },
      );
      isBusy.current = false;
      setIsSaving(false);
      return false;
    }
  }

  return {
    draft,
    errors,
    isSaving,
    changeDetails,
    changeQuestion,
    addQuestion,
    removeQuestion,
    save,
  };
}
