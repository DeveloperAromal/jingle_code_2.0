"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { AUTH_ROUTES } from "../constant";
import { readLogin, validateLogin } from "../helpers/validation";
import { useAuth } from "../hooks/use-auth";
import { useAuthForm } from "../hooks/use-auth-form";
import { AuthScreen } from "./auth-screen";
import { FormError } from "./form-error";
import { PasswordField } from "./password-field";
import { SignedIn } from "./signed-in";

export function LoginForm() {
  const { user, login } = useAuth();
  const { isPending, formError, fieldErrors, formProps } = useAuthForm({
    read: readLogin,
    validate: validateLogin,
    submit: login,
  });

  if (user && !isPending) {
    return <SignedIn user={user} />;
  }

  return (
    <AuthScreen
      title="Log in"
      prompt="New here?"
      link={{ href: AUTH_ROUTES.signup, label: "Create an account" }}
    >
      <form {...formProps} className="grid gap-5">
        <Field
          id="login-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          error={fieldErrors.email}
        />
        <PasswordField
          id="login-password"
          autoComplete="current-password"
          error={fieldErrors.password}
        />
        <div className="grid">
          <FormError message={formError} />
          <Button type="submit" isPending={isPending}>
            {isPending ? "Logging in…" : "Log in"}
          </Button>
        </div>
      </form>
    </AuthScreen>
  );
}
