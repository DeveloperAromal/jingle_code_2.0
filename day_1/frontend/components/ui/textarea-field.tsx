import type { ComponentProps } from "react";
import { Label } from "./label";

type TextareaFieldProps = Omit<ComponentProps<"textarea">, "id"> & {
  id: string;
  label: string;
  error?: string;
};

export function TextareaField({
  id,
  label,
  error,
  className = "",
  ...props
}: TextareaFieldProps) {
  const messageId = `${id}-message`;

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={2}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? messageId : undefined}
        className={`field-sizing-content min-h-16 w-full min-w-0 resize-y rounded-md border border-input bg-background px-3 py-2 text-base text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/15 aria-invalid:border-foreground sm:text-sm ${className}`}
        {...props}
      />
      {error ? (
        <p id={messageId} className="text-sm font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}
