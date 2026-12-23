"use client";

import { useEffect, useState } from "react";
import { formatCountdown } from "../helpers/countdown";

type CountdownProps = {
  startsAt: string;
  clockOffset: number;
};

export function Countdown({ startsAt, clockOffset }: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const secondsLeft = Math.ceil(
    (Date.parse(startsAt) - now - clockOffset) / 1000,
  );

  return (
    <span role="timer">
      {secondsLeft > 0 ? formatCountdown(secondsLeft) : "Starting…"}
    </span>
  );
}
