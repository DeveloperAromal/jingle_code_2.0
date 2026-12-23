"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { JOIN_PATH } from "@/features/join/constant";
import { withJoinCode } from "@/features/join/helpers/join-code";
import { CONSOLE_ROUTES } from "../constant";
import type { Game } from "../types";
import { CopyButton } from "./copy-button";
import { StartTimeForm } from "./start-time-form";

export function ShareDialog({
  game,
  isHosting = false,
  onChange,
  onClose,
}: {
  game: Game;
  isHosting?: boolean;
  onChange: (game: Game) => void;
  onClose: () => void;
}) {
  const link = `${window.location.origin}${withJoinCode(JOIN_PATH, game.join_code)}`;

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
      <div className="grid grid-cols-2 gap-2">
        <CopyButton text={link} label="Copy link" />
        <CopyButton text={game.join_code} label="Copy code" />
      </div>
      {game.status === "lobby" ? (
        <StartTimeForm game={game} onChange={onChange} />
      ) : null}
      {isHosting ? (
        <Button onClick={onClose}>Done</Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
          <Link
            href={`${CONSOLE_ROUTES.games}/${game.id}`}
            onClick={onClose}
            className={buttonStyles()}
          >
            Host game
          </Link>
        </div>
      )}
    </Dialog>
  );
}
