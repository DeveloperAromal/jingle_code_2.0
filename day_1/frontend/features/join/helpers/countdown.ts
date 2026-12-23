const DAY = 24 * 60 * 60;

export function formatCountdown(secondsLeft: number) {
  const days = Math.floor(secondsLeft / DAY);
  const hours = Math.floor((secondsLeft % DAY) / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const parts =
    days > 0 || hours > 0 ? [hours, minutes, seconds] : [minutes, seconds];
  const clock = parts.map((part) => String(part).padStart(2, "0")).join(":");
  return days > 0 ? `${days}d ${clock}` : clock;
}
