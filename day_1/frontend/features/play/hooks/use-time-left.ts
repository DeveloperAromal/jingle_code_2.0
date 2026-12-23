"use client";

import { useEffect, useState } from "react";
import { TIMER_TICK_MS } from "../constant";

export function useTimeLeft(endsAt: string | null, clockOffset: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TIMER_TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return endsAt ? Math.max(0, Date.parse(endsAt) - now - clockOffset) : 0;
}
