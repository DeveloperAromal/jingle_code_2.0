"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AUTH_ROUTES } from "@/features/auth/constant";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ConsoleSidebar } from "./console-sidebar";
import { LogoutButton } from "./logout-button";
import { StatusMessage } from "./status-message";

export function ConsoleShell({ children }: { children: ReactNode }) {
  const { user, isLoading, error, refresh } = useAuth();
  const router = useRouter();
  const isLoggedOut = !isLoading && !user && !error;

  useEffect(() => {
    if (isLoggedOut) router.replace(AUTH_ROUTES.login);
  }, [isLoggedOut, router]);

  if (!user) {
    return (
      <>
        <main className="grid flex-1 place-items-center p-6">
          {error ? (
            <StatusMessage
              message={error}
              action={
                <Button variant="outline" onClick={() => void refresh()}>
                  Try again
                </Button>
              }
            />
          ) : (
            <p className="text-sm text-muted-foreground">Loading…</p>
          )}
        </main>
        {children}
      </>
    );
  }

  if (user.role !== "admin") {
    return (
      <>
        <main className="grid flex-1 place-items-center p-6">
          <StatusMessage
            title="The console is for admins"
            message={`${user.email} doesn't have admin access, so it can't create or share quizzes.`}
            action={<LogoutButton />}
          />
        </main>
        {children}
      </>
    );
  }

  return (
    <div className="flex flex-1 flex-col md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <ConsoleSidebar user={user} />
      <main key={user.id} className="w-full min-w-0 px-5 py-8 md:px-10 md:py-10">
        {children}
      </main>
    </div>
  );
}
