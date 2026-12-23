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

export function formatTimer(secondsLeft: number) {
  return secondsLeft >= 60 ? formatCountdown(secondsLeft) : String(secondsLeft);
}

const ordinalRules = new Intl.PluralRules("en", { type: "ordinal" });
const ordinalEndings: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "st",
  two: "nd",
  few: "rd",
};

export function formatPlace(rank: number) {
  return `${rank.toLocaleString()}${ordinalEndings[ordinalRules.select(rank)] ?? "th"}`;
}
