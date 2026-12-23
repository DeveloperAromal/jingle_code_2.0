"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  signupRequest,
} from "../helpers/auth-api";
import type {
  AuthContextValue,
  LoginInput,
  SignupInput,
  User,
} from "../types";

type AuthState = Pick<AuthContextValue, "user" | "isLoading" | "error">;

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  });

  const latestCheck = useRef(0);

  const refresh = useCallback(async () => {
    const check = ++latestCheck.current;
    let user: User | null = null;
    let error: string | null = null;

    try {
      user = await fetchCurrentUser();
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Something went wrong.";
    }

    if (check === latestCheck.current) {
      setState({ user, isLoading: false, error });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (input: LoginInput) => {
      await loginRequest(input);
      await refresh();
    },
    [refresh],
  );

  const signup = useCallback(
    async (input: SignupInput) => {
      await signupRequest(input);
      await login({ email: input.email, password: input.password });
    },
    [login],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    latestCheck.current++;
    setState({ user: null, isLoading: false, error: null });
  }, []);

  const value = useMemo(
    () => ({ ...state, login, signup, logout, refresh }),
    [state, login, signup, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
