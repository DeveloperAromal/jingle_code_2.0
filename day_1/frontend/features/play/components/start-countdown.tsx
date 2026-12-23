"use client";

import { formatCountdown } from "../helpers/format";
import { useTimeLeft } from "../hooks/use-time-left";

type StartCountdownProps = {
  startsAt: string;
  clockOffset: number;
};

export function StartCountdown({ startsAt, clockOffset }: StartCountdownProps) {
  const secondsLeft = Math.ceil(useTimeLeft(startsAt, clockOffset) / 1000);

  return (
    <span role="timer">
      {secondsLeft > 0 ? formatCountdown(secondsLeft) : "Starting…"}
    </span>
  );
}
