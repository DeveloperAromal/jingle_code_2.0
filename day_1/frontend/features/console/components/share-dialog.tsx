"use client";

import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { JOIN_PATH } from "../constant";
import type { Game } from "../types";
import { CopyButton } from "./copy-button";

export function ShareDialog({
  game,
  onClose,
}: {
  game: Game;
  onClose: () => void;
}) {
  const link = `${window.location.origin}${JOIN_PATH}?code=${game.join_code}`;

  return (
    <Dialog title={`Share ${game.quiz_title}`} onClose={onClose}>
      <div className="grid justify-items-center gap-5">
        <QRCodeSVG
          value={link}
          size={208}
          level="M"
          marginSize={4}
          title={`QR code for ${link}`}
          className="rounded-md border border-border"
        />
        <div className="grid gap-1 text-center">
          <p className="text-sm text-muted-foreground">Game code</p>
          <p className="text-3xl font-semibold tracking-widest tabular-nums">
            {game.join_code}
          </p>
        </div>
        <p className="text-center text-sm break-all text-muted-foreground">
          {link}
        </p>
      </div>
      <div className="grid gap-2">
        <div className="grid grid-cols-2 gap-2">
          <CopyButton text={link} label="Copy link" />
          <CopyButton text={game.join_code} label="Copy code" />
        </div>
        <Button onClick={onClose}>Done</Button>
      </div>
    </Dialog>
  );
}
