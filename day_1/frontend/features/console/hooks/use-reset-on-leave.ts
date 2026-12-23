"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

export function useResetOnLeave(reset: () => void) {
  const shouldReset = useRef(false);

  useLayoutEffect(
    () => () => {
      if (!shouldReset.current) return;
      shouldReset.current = false;
      reset();
    },
    [reset],
  );

  return useCallback(() => {
    shouldReset.current = true;
  }, []);
}
