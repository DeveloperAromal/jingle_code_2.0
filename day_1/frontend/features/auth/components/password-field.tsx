"use client";

import { useLayoutEffect, useState, type ComponentProps } from "react";
import { Field } from "@/components/ui/field";

type PasswordFieldProps = Omit<
  ComponentProps<typeof Field>,
  "type" | "action" | "label" | "name"
>;

export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  useLayoutEffect(() => () => setIsVisible(false), []);

  return (
    <Field
      {...props}
      name="password"
      label="Password"
      type={isVisible ? "text" : "password"}
      autoCapitalize="none"
      spellCheck={false}
      action={
        <button
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-controls={props.id}
          onClick={() => setIsVisible((visible) => !visible)}
          className="absolute inset-y-1 right-1 rounded-sm px-2 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-foreground"
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
