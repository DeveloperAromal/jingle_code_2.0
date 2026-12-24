import { useEffect } from "react";
import { useTree } from "./use-tree";

const STEP = 0.02;
const TURN = 0.08;

export function useShortcuts() {
  const { selected, move, remove, select, undo, redo } = useTree();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [role=radiogroup], [role=tablist]")) {
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (!selected) return;
      const nudges: Record<string, [number, number]> = {
        ArrowUp: [STEP, 0],
        ArrowDown: [-STEP, 0],
        ArrowLeft: [0, -TURN],
        ArrowRight: [0, TURN],
      };
      const nudge = nudges[event.key];
      if (nudge) {
        event.preventDefault();
        const angle = selected.angle + nudge[1];
        move(
          selected.id,
          Math.min(0.95, Math.max(0.05, selected.height + nudge[0])),
          Math.atan2(Math.sin(angle), Math.cos(angle)),
          `nudge-${selected.id}`,
        );
      } else if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        remove(selected.id);
      } else if (event.key === "Escape") {
        select(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, move, remove, select, undo, redo]);
}
