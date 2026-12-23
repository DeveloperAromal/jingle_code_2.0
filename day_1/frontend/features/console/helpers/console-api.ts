import { backendRequest, endpoints } from "@/config/backend";
import type {
  Game,
  Leaderboard,
  Question,
  QuestionInput,
  Quiz,
  QuizDetail,
  QuizInput,
} from "../types";

export function listQuizzes() {
  return backendRequest<Quiz[]>(endpoints.quizzes.all);
}

export function getQuiz(quizId: number) {
  return backendRequest<QuizDetail>(endpoints.quizzes.byId(quizId));
}

export function createQuiz(input: QuizInput) {
  return backendRequest<Quiz>(endpoints.quizzes.all, {
    method: "POST",
    body: input,
  });
}

export function updateQuiz(
  quizId: number,
  input: QuizInput & { is_published: boolean },
) {
  return backendRequest<Quiz>(endpoints.quizzes.byId(quizId), {
    method: "PUT",
    body: input,
  });
}

export function deleteQuiz(quizId: number) {
  return backendRequest(endpoints.quizzes.byId(quizId), { method: "DELETE" });
}

export function createQuestion(quizId: number, input: QuestionInput) {
  return backendRequest<Question>(endpoints.quizzes.questions(quizId), {
    method: "POST",
    body: input,
  });
}

export function updateQuestion(
  quizId: number,
  questionId: number,
  input: QuestionInput,
) {
  return backendRequest<Question>(
    endpoints.quizzes.question(quizId, questionId),
    { method: "PUT", body: input },
  );
}

export function deleteQuestion(quizId: number, questionId: number) {
  return backendRequest(endpoints.quizzes.question(quizId, questionId), {
    method: "DELETE",
  });
}

export async function listHostedGames() {
  const games = await backendRequest<Game[]>(endpoints.games.all);
  return games.filter((game) => game.is_host);
}

export function setStartTime(gameId: number, startsAt: string | null) {
  return backendRequest<Game>(endpoints.games.startTime(gameId), {
    method: "PUT",
    body: { starts_at: startsAt },
  });
}

export function getLeaderboard() {
  return backendRequest<Leaderboard>(endpoints.leaderboard.overall);
}

export function setPublished(quiz: Quiz, isPublished: boolean) {
  return updateQuiz(quiz.id, {
    title: quiz.title,
    description: quiz.description,
    is_published: isPublished,
  });
}

export async function shareQuiz(quizId: number): Promise<Game> {
  const quiz = await getQuiz(quizId);
  if (!quiz.questions?.length) {
    throw new Error("Add at least one question before you share this quiz.");
  }

  const games = await listHostedGames();
  const openGame = games.find(
    (game) => game.quiz_id === quizId && game.status === "lobby",
  );
  if (openGame) return openGame;

  if (!quiz.is_published) {
    await setPublished(quiz, true);
  }
  return backendRequest<Game>(endpoints.games.all, {
    method: "POST",
    body: { quiz_id: quizId },
  });
}
