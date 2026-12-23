"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ResultCard } from "../types";
import { ShareResultDialog } from "./share-result-dialog";

export function ShareResult({ getCard }: { getCard: () => ResultCard }) {
  const [card, setCard] = useState<ResultCard | null>(null);

  return (
    <>
      <Button variant="outline" onClick={() => setCard(getCard())}>
        Share result
      </Button>
      {card ? (
        <ShareResultDialog card={card} onClose={() => setCard(null)} />
      ) : null}
    </>
  );
}
