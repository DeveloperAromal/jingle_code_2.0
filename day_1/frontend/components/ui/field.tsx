import type { ComponentProps, ReactNode } from "react";
import { Input } from "./input";
import { Label } from "./label";

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  action?: ReactNode;
};

export function Field({
  id,
  label,
  hint,
  error,
  action,
  className = "",
  ...props
}: FieldProps) {
  const message = error ?? hint;
  const messageId = `${id}-message`;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={`${action ? "pr-16" : ""} ${className}`}
          {...props}
        />
        {action}
      </div>
      {message ? (
        <p
          id={messageId}
          className={`text-sm ${error ? "font-medium text-foreground" : "text-muted-foreground"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
