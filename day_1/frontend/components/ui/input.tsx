import type { ComponentProps } from "react";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/15 aria-invalid:border-foreground sm:text-sm ${className}`}
      {...props}
    />
  );
}
