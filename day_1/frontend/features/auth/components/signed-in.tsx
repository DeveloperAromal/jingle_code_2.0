"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AUTH_ROUTES } from "../constant";
import { useAuth } from "../hooks/use-auth";
import type { User } from "../types";
import { FormError } from "./form-error";

export function SignedIn({ user }: { user: User }) {
  const { logout } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (isPending) return;

    setError(null);
    setIsPending(true);
    try {
      await logout();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong.",
      );
      setIsPending(false);
    }
  }

  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          You&apos;re logged in
        </h1>
        <p className="text-sm break-words text-muted-foreground">
          {user.name}, {user.email}
        </p>
      </div>
      <div className="grid gap-4">
        <div className="grid">
          <FormError message={error} />
          <Button isPending={isPending} onClick={handleLogout}>
            {isPending ? "Logging out…" : "Log out"}
          </Button>
        </div>
        <Link
          href={AUTH_ROUTES.afterLogin}
          className="justify-self-center rounded-sm text-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Go to console
        </Link>
      </div>
    </div>
  );
}
