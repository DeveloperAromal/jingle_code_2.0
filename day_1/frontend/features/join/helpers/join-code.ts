import { JOIN_CODE_LENGTH } from "../constant";

export function cleanJoinCode(text: string) {
  return text.replace(/\D/g, "").slice(0, JOIN_CODE_LENGTH);
}

export function readJoinCode(params: Pick<URLSearchParams, "get">) {
  const code = params.get("code") ?? "";
  return /^\d+$/.test(code) && code.length === JOIN_CODE_LENGTH ? code : "";
}

export function withJoinCode(path: string, code: string) {
  return code.length === JOIN_CODE_LENGTH ? `${path}?code=${code}` : path;
}
