"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";

export function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  return user?.role === "admin" ? children : null;
}
