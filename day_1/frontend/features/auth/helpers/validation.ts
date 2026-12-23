import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "../constant";
import type { FieldErrors, LoginInput, SignupInput } from "../types";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

function readText(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export function readLogin(data: FormData): LoginInput {
  return {
    email: readText(data, "email").trim(),
    password: readText(data, "password"),
  };
}

export function readSignup(data: FormData): SignupInput {
  return { name: readText(data, "name").trim(), ...readLogin(data) };
}

export function validateLogin(input: LoginInput): FieldErrors<LoginInput> {
  const errors: FieldErrors<LoginInput> = {};

  if (!EMAIL_PATTERN.test(input.email)) {
    errors.email = "Enter your email, like name@example.com.";
  }
  if (!input.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export function validateSignup(input: SignupInput): FieldErrors<SignupInput> {
  const errors: FieldErrors<SignupInput> = validateLogin(input);

  if (!input.name) {
    errors.name = "Enter your name.";
  } else if (input.name.length > NAME_MAX_LENGTH) {
    errors.name = `Use ${NAME_MAX_LENGTH} characters or fewer.`;
  }
  if (input.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  } else if (input.password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Use ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}
