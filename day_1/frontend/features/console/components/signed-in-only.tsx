"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function SignedInOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  return user ? children : null;
}
