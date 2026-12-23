"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/features/auth/components/form-error";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NICKNAME_MAX_LENGTH } from "../constant";
import { useJoinForm } from "../hooks/use-join-form";
import { JoinHeader } from "./join-header";

export function JoinForm({ initialCode = "" }: { initialCode?: string }) {
  const { user, isLoading } = useAuth();
  const form = useJoinForm(initialCode);
  const isLoggedOut = !user && !isLoading;

  return (
    <>
      <JoinHeader code={form.code} />
      <main className="mx-auto w-full max-w-sm px-6 pt-[max(2rem,12vh)] pb-12">
        <div className="grid gap-8">
          <div className="grid gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              Join a game
            </h1>
            <p className="text-sm text-muted-foreground">
              {isLoggedOut
                ? "Enter the code from your host. You'll need an account to play."
                : "Enter the code from your host."}
            </p>
          </div>
          <form
            method="post"
            noValidate
            onSubmit={form.submit}
            className="grid gap-5"
          >
            <Field
              id="join-code"
              name="code"
              label="Game code"
              inputMode="numeric"
              autoComplete="off"
              placeholder="000000"
              value={form.code}
              error={form.errors.code}
              onChange={(event) => form.changeCode(event.target.value)}
              className="h-16! text-center text-3xl! font-semibold tracking-[0.3em] tabular-nums placeholder:text-muted-foreground/40"
            />
            {user ? (
              <Field
                id="join-nickname"
                name="nickname"
                label="Nickname"
                autoComplete="nickname"
                maxLength={NICKNAME_MAX_LENGTH}
                value={form.nickname}
                error={form.errors.nickname}
                onChange={(event) => form.changeNickname(event.target.value)}
              />
            ) : null}
            <div className="grid">
              <FormError message={form.errors.form ?? null} />
              <Button type="submit" isPending={form.isPending || isLoading}>
                {form.isPending ? "Joining…" : "Join game"}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
