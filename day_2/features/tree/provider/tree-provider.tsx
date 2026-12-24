"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { MAX_DECORATIONS, MAX_GIFTS } from "../constant";
import { consumeShareLink, loadDesign, saveDesign } from "../helpers/design-codec";
import { applyLookTo, createId, findOpenSpot } from "../helpers/looks";
import type { Brush, Design, TreeContextValue } from "../types";
import { TreeContext } from "./tree-context";

type History = {
  past: Design[];
  design: Design;
  future: Design[];
  mergeKey: string | null;
};

type Action =
  | {
      type: "update";
      change: (design: Design) => Design;
      mergeKey: string | null;
    }
  | { type: "undo" }
  | { type: "redo" };

const HISTORY_LIMIT = 60;

function reducer(state: History, action: Action): History {
  if (action.type === "undo") {
    const previous = state.past.at(-1);
    if (!previous) return state;
    return {
      past: state.past.slice(0, -1),
      design: previous,
      future: [state.design, ...state.future],
      mergeKey: null,
    };
  }
  if (action.type === "redo") {
    const [next, ...rest] = state.future;
    if (!next) return state;
    return {
      past: [...state.past, state.design],
      design: next,
      future: rest,
      mergeKey: null,
    };
  }
  const design = action.change(state.design);
  if (design === state.design) return state;
  const merges = action.mergeKey !== null && action.mergeKey === state.mergeKey;
  return {
    past: merges
      ? state.past
      : [...state.past, state.design].slice(-HISTORY_LIMIT),
    design,
    future: [],
    mergeKey: action.mergeKey,
  };
}

export function TreeProvider({ children }: { children: ReactNode }) {
  const [history, dispatch] = useReducer(reducer, null, () => ({
    past: [],
    design: loadDesign(),
    future: [],
    mergeKey: null,
  }));
  const [brush, setBrush] = useState<Brush>({ kind: "ball", color: "#c4202b" });
  const [selectedId, select] = useState<string | null>(null);
  const { design } = history;

  const hasEdits = history.past.length > 0 || history.future.length > 0;

  useEffect(() => consumeShareLink(), []);

  useEffect(() => {
    if (!hasEdits) return;
    const timer = window.setTimeout(() => saveDesign(design), 400);
    return () => window.clearTimeout(timer);
  }, [design, hasEdits]);

  const update = useCallback<TreeContextValue["update"]>(
    (change, mergeKey) =>
      dispatch({ type: "update", change, mergeKey: mergeKey ?? null }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);

  const hang = useCallback(
    (height: number, angle: number) => {
      const item = { id: createId(), ...brush, height, angle };
      update((current) =>
        current.decorations.length >= MAX_DECORATIONS
          ? current
          : { ...current, decorations: [...current.decorations, item] },
      );
    },
    [brush, update],
  );

  const hangAnywhere = useCallback(() => {
    const spot = findOpenSpot(design.decorations);
    hang(spot.height, spot.angle);
  }, [design.decorations, hang]);

  const move = useCallback<TreeContextValue["move"]>(
    (id, height, angle, mergeKey) =>
      update(
        (current) => ({
          ...current,
          decorations: current.decorations.map((item) =>
            item.id === id ? { ...item, height, angle } : item,
          ),
        }),
        mergeKey,
      ),
    [update],
  );

  const recolor = useCallback(
    (id: string, color: string) =>
      update(
        (current) => ({
          ...current,
          decorations: current.decorations.map((item) =>
            item.id === id ? { ...item, color } : item,
          ),
        }),
        `recolor-${id}`,
      ),
    [update],
  );

  const remove = useCallback(
    (id: string) => {
      select(null);
      update((current) => ({
        ...current,
        decorations: current.decorations.filter((item) => item.id !== id),
      }));
    },
    [update],
  );

  const clearDecorations = useCallback(() => {
    select(null);
    update((current) => ({
      ...current,
      decorations: [],
      topper: { ...current.topper, kind: "none" },
      garland: { ...current.garland, kind: "none" },
    }));
  }, [update]);

  const applyLook = useCallback(
    (lookId: string) => {
      select(null);
      update((current) => applyLookTo(current, lookId));
    },
    [update],
  );

  const addGift = useCallback(
    () =>
      update((current) =>
        current.scene.gifts >= MAX_GIFTS
          ? current
          : {
              ...current,
              scene: { ...current.scene, gifts: current.scene.gifts + 1 },
            },
      ),
    [update],
  );

  const selected =
    design.decorations.find((item) => item.id === selectedId) ?? null;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const value = useMemo<TreeContextValue>(
    () => ({
      design,
      brush,
      selected,
      canUndo,
      canRedo,
      update,
      undo,
      redo,
      setBrush,
      select,
      hang,
      hangAnywhere,
      move,
      recolor,
      remove,
      clearDecorations,
      applyLook,
      addGift,
    }),
    [
      design,
      brush,
      selected,
      canUndo,
      canRedo,
      update,
      undo,
      redo,
      hang,
      hangAnywhere,
      move,
      recolor,
      remove,
      clearDecorations,
      applyLook,
      addGift,
    ],
  );

  return <TreeContext.Provider value={value}>{children}</TreeContext.Provider>;
}
