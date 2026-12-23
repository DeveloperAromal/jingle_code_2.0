import { QUIZ_LIMITS } from "../constant";
import type {
  OptionDraft,
  QuestionDraft,
  QuestionErrors,
  QuestionInput,
  QuizDetail,
  QuizDraft,
  QuizErrors,
  QuizInput,
} from "../types";

let lastKey = 0;

function nextKey() {
  lastKey += 1;
  return `draft-${lastKey}`;
}

export function newOption(text = ""): OptionDraft {
  return { key: nextKey(), text };
}

export function newQuestion(): QuestionDraft {
  return {
    key: nextKey(),
    id: null,
    text: "",
    points: "1",
    seconds: "30",
    options: [newOption(), newOption(), newOption(), newOption()],
    correctKey: null,
    isChanged: true,
  };
}

export function newQuiz(): QuizDraft {
  return {
    id: null,
    title: "",
    description: "",
    questions: [newQuestion()],
    removed: [],
    isChanged: false,
  };
}

export function toQuizDraft(quiz: QuizDetail): QuizDraft {
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description ?? "",
    removed: [],
    isChanged: false,
    questions: (quiz.questions ?? []).map((question) => {
      const options = question.options.map((option) => ({
        ...newOption(option.option_text),
        isCorrect: option.is_correct,
      }));

      return {
        key: nextKey(),
        id: question.id,
        text: question.question_text,
        points: String(question.points),
        seconds: String(question.time_limit_sec),
        options: options.map(({ key, text }) => ({ key, text })),
        correctKey: options.find((option) => option.isCorrect)?.key ?? null,
        isChanged: false,
      };
    }),
  };
}

export function toQuizInput(draft: QuizDraft): QuizInput {
  return {
    title: draft.title.trim(),
    description: draft.description.trim() || null,
  };
}

export function toQuestionInput(question: QuestionDraft): QuestionInput {
  return {
    question_text: question.text.trim(),
    points: Number(question.points),
    time_limit_sec: Number(question.seconds),
    options: question.options.map((option) => ({
      option_text: option.text.trim(),
      is_correct: option.key === question.correctKey,
    })),
  };
}

function isWholeNumber(value: string, max: number) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max;
}

function validateQuestion(question: QuestionDraft): QuestionErrors {
  const errors: QuestionErrors = {};

  if (!question.text.trim()) {
    errors.text = "Enter the question.";
  }
  if (question.options.some((option) => !option.text.trim())) {
    errors.options = "Fill in every option, or remove the ones you don't need.";
  } else if (!question.correctKey) {
    errors.options = "Select the correct option.";
  }
  if (!isWholeNumber(question.points, QUIZ_LIMITS.maxPoints)) {
    errors.points = `Use a whole number from 1 to ${QUIZ_LIMITS.maxPoints}.`;
  }
  if (!isWholeNumber(question.seconds, QUIZ_LIMITS.maxSeconds)) {
    errors.seconds = `Use a whole number from 1 to ${QUIZ_LIMITS.maxSeconds}.`;
  }

  return errors;
}

export function validateQuiz(draft: QuizDraft): QuizErrors | null {
  const errors: QuizErrors = { questions: {} };

  if (!draft.title.trim()) {
    errors.title = "Enter a title.";
  }
  for (const question of draft.questions) {
    const questionErrors = validateQuestion(question);
    if (Object.keys(questionErrors).length > 0) {
      errors.questions[question.key] = questionErrors;
    }
  }

  const isValid = !errors.title && Object.keys(errors.questions).length === 0;
  return isValid ? null : errors;
}
