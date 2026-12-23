"use client";

import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextareaField } from "@/components/ui/textarea-field";
import { CopyButton } from "@/features/console/components/copy-button";
import { RESULT_IMAGE } from "../constant";
import { linkedInPostUrl, xPostUrl } from "../helpers/result-card";
import { usePostLink } from "../hooks/use-post-link";
import { useResultImage } from "../hooks/use-result-image";
import type { ResultCard } from "../types";

type ShareResultDialogProps = {
  card: ResultCard;
  onClose: () => void;
};

const PASTE_HELP = "Paste it into your post with Ctrl+V, or ⌘V on a Mac.";

export function ShareResultDialog({ card, onClose }: ShareResultDialogProps) {
  const [post, setPost] = useState(card.post);
  const { canvasRef, file, error, canShare, download, share } =
    useResultImage(card);
  const { status, canCopy, openPost } = usePostLink(file);

  function help() {
    switch (status) {
      case "copied":
        return `Image copied. ${PASTE_HELP}`;
      case "blocked":
        return "Image copied, but your browser blocked the new tab. Click the button again.";
      case "failed":
        return "We couldn't copy the image. Download it, then add it to your post.";
      case "idle":
        return canCopy
          ? `The Post buttons fill in your text and copy the image. ${PASTE_HELP}`
          : "Your text is filled in. Download the image, then add it to your post.";
    }
  }

  return (
    <Dialog title="Share your result" onClose={onClose}>
      <canvas
        ref={canvasRef}
        width={RESULT_IMAGE.width}
        height={RESULT_IMAGE.height}
        role="img"
        aria-label={`${card.quizTitle}: ${card.headline}, ${card.detail}`}
        className="h-auto w-full rounded-md"
      />
      <TextareaField
        id="result-post"
        label="Your post"
        value={post}
        onChange={(event) => setPost(event.target.value)}
      />
      <div className="grid gap-2">
        {canShare ? (
          <Button onClick={() => void share(post)}>Share image and post</Button>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" isPending={!file} onClick={download}>
            Download image
          </Button>
          <CopyButton text={post} label="Copy post" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={xPostUrl(post)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => void openPost(event)}
            className={buttonStyles()}
          >
            Post on X
          </a>
          <a
            href={linkedInPostUrl(post)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => void openPost(event)}
            className={buttonStyles()}
          >
            Post on LinkedIn
          </a>
        </div>
        <p
          role="status"
          className={`text-sm ${status === "idle" ? "text-muted-foreground" : "font-medium"}`}
        >
          {help()}
        </p>
        <div role="alert" className="text-sm font-medium empty:hidden">
          {error}
        </div>
      </div>
      <Button variant="ghost" onClick={onClose}>
        Close
      </Button>
    </Dialog>
  );
}
