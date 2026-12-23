export type UserRole = "admin" | "user";

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type Session = {
  user: User;
  session: {
    expires_at: string;
  };
};

export type LoginInput = {
  email: string;
  password: string;
};

export type SignupInput = LoginInput & {
  name: string;
};

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (input: LoginInput) => Promise<void>;
  signup: (input: SignupInput) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;
