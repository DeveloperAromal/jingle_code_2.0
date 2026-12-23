"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { AUTH_ROUTES, PASSWORD_MIN_LENGTH } from "../constant";
import { readSignup, validateSignup } from "../helpers/validation";
import { useAuth } from "../hooks/use-auth";
import { useAuthForm } from "../hooks/use-auth-form";
import { AuthScreen } from "./auth-screen";
import { FormError } from "./form-error";
import { PasswordField } from "./password-field";
import { SignedIn } from "./signed-in";

export function SignupForm() {
  const { user, signup } = useAuth();
  const { isPending, formError, fieldErrors, formProps } = useAuthForm({
    read: readSignup,
    validate: validateSignup,
    submit: signup,
  });

  if (user && !isPending) {
    return <SignedIn user={user} />;
  }

  return (
    <AuthScreen
      title="Create an account"
      prompt="Already have one?"
      link={{ href: AUTH_ROUTES.login, label: "Log in" }}
    >
      <form {...formProps} className="grid gap-5">
        <Field
          id="signup-name"
          name="name"
          label="Name"
          autoComplete="name"
          error={fieldErrors.name}
        />
        <Field
          id="signup-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          error={fieldErrors.email}
        />
        <PasswordField
          id="signup-password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={fieldErrors.password}
        />
        <div className="grid">
          <FormError message={formError} />
          <Button type="submit" isPending={isPending}>
            {isPending ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </form>
    </AuthScreen>
  );
}
