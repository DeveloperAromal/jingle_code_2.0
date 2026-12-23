import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  isPending?: boolean;
};

export function Button({
  className = "",
  isPending = false,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-disabled={isPending || undefined}
      className={`inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:bg-primary ${className}`}
      {...props}
    />
  );
}
