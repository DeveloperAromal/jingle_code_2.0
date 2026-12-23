"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { AUTH_ROUTES } from "@/features/auth/constant";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { withJoinCode } from "../helpers/join-code";

export function JoinHeader({ code = "" }: { code?: string }) {
  const { user, isLoading } = useAuth();

  return (
    <header className="flex min-h-16 items-center justify-end gap-2 px-5 md:px-8">
      {user ? (
        <Link
          href={AUTH_ROUTES.afterLogin}
          className={buttonStyles({ variant: "outline" })}
        >
          Go to console
        </Link>
      ) : null}
      {!user && !isLoading ? (
        <>
          <Link
            href={withJoinCode(AUTH_ROUTES.login, code)}
            className={buttonStyles({ variant: "ghost" })}
          >
            Log in
          </Link>
          <Link
            href={withJoinCode(AUTH_ROUTES.signup, code)}
            className={buttonStyles({ variant: "outline" })}
          >
            Sign up
          </Link>
        </>
      ) : null}
    </header>
  );
}
