export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatNumber(value: number) {
  return value.toLocaleString();
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  const isToday = date.toDateString() === new Date().toDateString();

  return isToday
    ? `today at ${time}`
    : `${date.toLocaleDateString(undefined, { day: "numeric", month: "short" })} at ${time}`;
}

export function toDateTimeInput(value: string | null) {
  if (!value) return "";

  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
