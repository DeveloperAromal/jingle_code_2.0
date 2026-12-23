"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BackendError } from "@/config/backend";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { errorMessage } from "../helpers/errors";

type ResourceState<T> = {
  data: T | null;
  error: string | null;
};

export function useResource<T>(load: () => Promise<T>, version = 0) {
  const { refresh } = useAuth();
  const latest = useRef(0);
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    error: null,
  });

  const reload = useCallback(async () => {
    const request = ++latest.current;

    try {
      const data = await load();
      if (request === latest.current) setState({ data, error: null });
    } catch (error) {
      if (error instanceof BackendError && error.status === 401) {
        await refresh();
      }
      if (request === latest.current) {
        setState(({ data }) => ({ data, error: errorMessage(error) }));
      }
    }
  }, [load, refresh]);

  const clear = useCallback(() => setState({ data: null, error: null }), []);

  useEffect(() => {
    void reload();
  }, [reload, version]);

  return { ...state, reload, clear };
}
