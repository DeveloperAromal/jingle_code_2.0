"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { copyText } from "../helpers/copy-text";

type CopyState = "idle" | "copied" | "failed";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;

    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function handleCopy() {
    try {
      await copyText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const labels: Record<CopyState, string> = {
    idle: label,
    copied: "Copied",
    failed: "Couldn't copy",
  };

  return (
    <Button variant="outline" onClick={handleCopy}>
      <span aria-live="polite">{labels[state]}</span>
    </Button>
  );
}
