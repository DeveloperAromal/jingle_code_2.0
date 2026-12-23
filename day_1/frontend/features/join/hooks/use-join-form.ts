"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type SubmitEvent } from "react";
import { BackendError } from "@/config/backend";
import { AUTH_ROUTES } from "@/features/auth/constant";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "@/features/console/helpers/errors";
import {
  JOIN_CODE_LENGTH,
  JOIN_PATH,
  NICKNAME_MAX_LENGTH,
} from "../constant";
import { joinGame } from "../helpers/join-api";
import { cleanJoinCode, withJoinCode } from "../helpers/join-code";
import type { JoinErrors } from "../types";

export function useJoinForm(initialCode: string) {
  const router = useRouter();
  const { user, isLoading, error: authError, refresh } = useAuth();
  const isSubmitting = useRef(false);
  const [code, setCode] = useState(initialCode);
  const [typedNickname, setTypedNickname] = useState<string | null>(null);
  const [errors, setErrors] = useState<JoinErrors>({});
  const [isPending, setIsPending] = useState(false);

  const nickname =
    typedNickname ?? user?.name.slice(0, NICKNAME_MAX_LENGTH) ?? "";

  function changeCode(text: string) {
    setCode(cleanJoinCode(text));
    setErrors((current) => ({ ...current, code: undefined }));
  }

  function changeNickname(text: string) {
    setTypedNickname(text);
    setErrors((current) => ({ ...current, nickname: undefined }));
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting.current || isLoading) return;

    const invalid: JoinErrors = {};
    if (code.length !== JOIN_CODE_LENGTH) {
      invalid.code = `Enter the ${JOIN_CODE_LENGTH}-digit code.`;
    }
    if (user && !nickname.trim()) {
      invalid.nickname = "Enter a nickname.";
    }
    setErrors(invalid);

    const firstInvalid = Object.keys(invalid)[0];
    if (firstInvalid) {
      const field = event.currentTarget.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    if (!user) {
      if (authError) {
        setErrors({ form: authError });
        void refresh();
        return;
      }
      router.push(withJoinCode(AUTH_ROUTES.signup, code));
      return;
    }

    isSubmitting.current = true;
    setIsPending(true);
    try {
      const game = await joinGame({
        join_code: code,
        nickname: nickname.trim(),
      });
      router.push(`${JOIN_PATH}?game=${game.id}`);
    } catch (error) {
      const status = error instanceof BackendError ? error.status : 0;
      if (status === 401) await refresh();
      setErrors(
        status === 404
          ? { code: errorMessage(error) }
          : { form: errorMessage(error) },
      );
    } finally {
      isSubmitting.current = false;
      setIsPending(false);
    }
  }

  return {
    code,
    nickname,
    errors,
    isPending,
    changeCode,
    changeNickname,
    submit,
  };
}
