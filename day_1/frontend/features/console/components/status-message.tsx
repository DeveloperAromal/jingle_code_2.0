import type { ReactNode } from "react";

type StatusMessageProps = {
  title?: string;
  message: string;
  action?: ReactNode;
};

export function StatusMessage({ title, message, action }: StatusMessageProps) {
  return (
    <div className="grid max-w-sm justify-items-start gap-4">
      <div className="grid gap-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <p className="text-sm break-words text-muted-foreground">{message}</p>
      </div>
      {action}
    </div>
  );
}
