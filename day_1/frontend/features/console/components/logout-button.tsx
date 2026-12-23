"use client";

import { LogOut } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";

type LogoutButtonProps = Pick<
  ComponentProps<typeof Button>,
  "size" | "className"
>;

export function LogoutButton(props: LogoutButtonProps) {
  const { logout } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function handleLogout() {
    if (isPending) return;

    setHasFailed(false);
    setIsPending(true);
    try {
      await logout();
    } catch {
      setHasFailed(true);
      setIsPending(false);
    }
  }

  let label = "Log out";
  if (isPending) label = "Logging out…";
  if (hasFailed) label = "Couldn't log out, retry";

  return (
    <Button
      {...props}
      variant="danger"
      isPending={isPending}
      onClick={handleLogout}
    >
      <LogOut aria-hidden className="size-4 shrink-0" />
      {label}
    </Button>
  );
}
