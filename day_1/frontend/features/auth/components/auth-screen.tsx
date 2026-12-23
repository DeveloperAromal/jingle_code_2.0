import type { ReactNode } from "react";
import { AuthLink } from "./auth-link";

type AuthScreenProps = {
  title: string;
  prompt: string;
  link: { href: string; label: string };
  children: ReactNode;
};

export function AuthScreen({ title, prompt, link, children }: AuthScreenProps) {
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">
          {prompt}{" "}
          <AuthLink
            href={link.href}
            className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {link.label}
          </AuthLink>
        </p>
      </div>
      {children}
    </div>
  );
}
