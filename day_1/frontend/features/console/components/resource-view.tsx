import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusMessage } from "./status-message";

type ResourceViewProps<T> = {
  resource: {
    data: T | null;
    error: string | null;
    reload: () => Promise<void>;
  };
  children: (data: T) => ReactNode;
};

export function ResourceView<T>({ resource, children }: ResourceViewProps<T>) {
  const { data, error, reload } = resource;

  if (data !== null) return children(data);
  if (error) {
    return (
      <StatusMessage
        message={error}
        action={
          <Button variant="outline" onClick={() => void reload()}>
            Try again
          </Button>
        }
      />
    );
  }
  return <p className="text-sm text-muted-foreground">Loading…</p>;
}
