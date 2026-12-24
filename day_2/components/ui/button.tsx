import type { ComponentProps } from "react";

const variants = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-hover aria-disabled:hover:bg-primary",
  outline:
    "border border-input bg-background text-foreground hover:bg-muted aria-disabled:hover:bg-background",
  ghost:
    "text-muted-foreground hover:bg-muted hover:text-foreground aria-disabled:hover:bg-transparent",
  danger:
    "bg-danger-muted text-danger hover:bg-danger-hover aria-disabled:hover:bg-danger-muted",
} as const;

const sizes = {
  default: "h-10 px-4",
  small: "h-8 px-3",
} as const;

type ButtonStyle = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function buttonStyles({
  variant = "primary",
  size = "default",
}: ButtonStyle = {}) {
  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:cursor-default aria-disabled:opacity-60 ${variants[variant]} ${sizes[size]}`;
}

type ButtonProps = ComponentProps<"button"> &
  ButtonStyle & {
    isPending?: boolean;
  };

export function Button({
  className = "",
  isPending = false,
  type = "button",
  variant,
  size,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-disabled={isPending || undefined}
      className={`${buttonStyles({ variant, size })} ${className}`}
      {...props}
    />
  );
}
