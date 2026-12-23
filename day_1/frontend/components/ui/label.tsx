import type { ComponentProps } from "react";

export function Label({
  className = "",
  ...props
}: ComponentProps<"label"> & { htmlFor: string }) {
  return (
    <label
      className={`text-sm font-medium text-foreground ${className}`}
      {...props}
    />
  );
}
