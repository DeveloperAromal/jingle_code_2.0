import { BackendError, backendRequest, endpoints } from "@/config/backend";
import type { LoginInput, Session, SignupInput, User } from "../types";

export function signupRequest(input: SignupInput) {
  return backendRequest<User>(endpoints.auth.signup, {
    method: "POST",
    body: input,
  });
}

export function loginRequest(input: LoginInput) {
  return backendRequest(endpoints.auth.login, { method: "POST", body: input });
}

export function logoutRequest() {
  return backendRequest(endpoints.auth.logout, { method: "POST" });
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { user } = await backendRequest<Session>(endpoints.auth.me);
    return user;
  } catch (error) {
    if (error instanceof BackendError && error.status === 401) {
      return null;
    }
    throw error;
  }
}
