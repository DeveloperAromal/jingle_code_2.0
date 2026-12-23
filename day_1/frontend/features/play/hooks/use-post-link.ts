"use client";

import { useState, type MouseEvent } from "react";
import { copyImage } from "../helpers/result-image";

type PostStatus = "idle" | "copied" | "blocked" | "failed";

export function usePostLink(image: File | null) {
  const [status, setStatus] = useState<PostStatus>("idle");
  const canCopy =
    typeof ClipboardItem !== "undefined" &&
    typeof navigator.clipboard?.write === "function";

  async function openPost(event: MouseEvent<HTMLAnchorElement>) {
    if (!image || !canCopy || status === "failed") return;
    if (status === "blocked") {
      setStatus("copied");
      return;
    }

    event.preventDefault();
    const url = event.currentTarget.href;
    let isCopied = true;
    try {
      await copyImage(image);
    } catch {
      isCopied = false;
    }

    const tab = window.open(url, "_blank");
    if (tab) {
      tab.opener = null;
      setStatus(isCopied ? "copied" : "failed");
    } else {
      setStatus(isCopied ? "blocked" : "failed");
    }
  }

  return { status, canCopy, openPost };
}
