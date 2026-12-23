import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-sm px-6 pt-[max(3rem,18vh)] pb-12">
      {children}
    </main>
  );
}
