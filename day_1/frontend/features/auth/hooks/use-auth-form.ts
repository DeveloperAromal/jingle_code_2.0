"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { JOIN_PATH } from "@/features/join/constant";
import { readJoinCode, withJoinCode } from "@/features/join/helpers/join-code";
import { AUTH_ROUTES } from "../constant";
import type { FieldErrors } from "../types";

type AuthFormOptions<T> = {
  read: (data: FormData) => T;
  validate: (input: T) => FieldErrors<T>;
  submit: (input: T) => Promise<void>;
};

export function useAuthForm<T extends object>({
  read,
  validate,
  submit,
}: AuthFormOptions<T>) {
  const router = useRouter();
  const isSubmitting = useRef(false);
  const [isPending, setIsPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<T>>({});

  useLayoutEffect(
    () => () => {
      isSubmitting.current = false;
      setIsPending(false);
      setFormError(null);
      setFieldErrors({});
    },
    [],
  );
  const formRef = useCallback(
    (form: HTMLFormElement | null) => () => form?.reset(),
    [],
  );

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting.current) return;

    const form = event.currentTarget;
    const input = read(new FormData(form));
    const errors = validate(input);

    setFormError(null);
    setFieldErrors(errors);

    const firstInvalid = Array.from(form.elements).find(
      (element): element is HTMLInputElement =>
        element instanceof HTMLInputElement && element.name in errors,
    );
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    isSubmitting.current = true;
    setIsPending(true);
    try {
      await submit(input);
      const code = readJoinCode(new URLSearchParams(window.location.search));
      router.replace(
        code ? withJoinCode(JOIN_PATH, code) : AUTH_ROUTES.afterLogin,
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      isSubmitting.current = false;
      setIsPending(false);
    }
  }

  function onChange(event: ChangeEvent<HTMLFormElement>) {
    const { name } = event.target as unknown as HTMLInputElement;
    if (name in fieldErrors) {
      setFieldErrors((errors) => ({ ...errors, [name]: undefined }));
    }
  }

  return {
    isPending,
    formError,
    fieldErrors,
    formProps: {
      ref: formRef,
      method: "post",
      noValidate: true,
      onSubmit,
      onChange,
    } as const,
  };
}
