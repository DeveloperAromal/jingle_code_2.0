type Id = number | string;

export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const API_URL = `${BACKEND_URL}/api/v1`;

export const endpoints = {
  health: `${BACKEND_URL}/health`,

  auth: {
    signup: `${API_URL}/auth/signup`,
    login: `${API_URL}/auth/login`,
    logout: `${API_URL}/auth/logout`,
    me: `${API_URL}/auth/me`,
  },

  quizzes: {
    all: `${API_URL}/quizzes`,
    byId: (quizId: Id) => `${API_URL}/quizzes/${quizId}`,
    questions: (quizId: Id) => `${API_URL}/quizzes/${quizId}/questions`,
    question: (quizId: Id, questionId: Id) =>
      `${API_URL}/quizzes/${quizId}/questions/${questionId}`,
  },

  games: {
    all: `${API_URL}/games`,
    join: `${API_URL}/games/join`,
    byId: (gameId: Id) => `${API_URL}/games/${gameId}`,
    status: (gameId: Id) => `${API_URL}/games/${gameId}/status`,
    startTime: (gameId: Id) => `${API_URL}/games/${gameId}/start-time`,
    answers: (gameId: Id) => `${API_URL}/games/${gameId}/answers`,
    leaderboard: (gameId: Id) => `${API_URL}/games/${gameId}/leaderboard`,
    practice: (gameId: Id) => `${API_URL}/games/${gameId}/practice`,
    practiceAnswers: (gameId: Id, attemptId: Id) =>
      `${API_URL}/games/${gameId}/practice/${attemptId}/answers`,
  },

  leaderboard: {
    overall: `${API_URL}/leaderboard`,
  },
} as const;

type BackendResponse<T> = {
  success: boolean;
  status_code: number;
  data?: T;
  message?: string;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
};

export class BackendError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BackendError";
    this.status = status;
  }
}

export async function backendRequest<T = void>(
  url: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      credentials: "include",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new BackendError(
      "We can't reach the server. Check your connection and try again.",
      0,
    );
  }

  const result: BackendResponse<T> | null = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result) {
    throw new BackendError(
      result?.message ?? "Something went wrong. Please try again.",
      response.status,
    );
  }

  return result.data as T;
}
