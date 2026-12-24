"use client";

import {
  Lightbulb,
  Mountain,
  Redo2,
  Sparkles,
  TreePine,
  Undo2,
} from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { useTree } from "../../hooks/use-tree";
import { DecorateTab } from "./decorate-tab";
import { LightsTab } from "./lights-tab";
import { SceneTab } from "./scene-tab";
import { TreeTab } from "./tree-tab";

const TABS = [
  { id: "tree", name: "Tree", icon: TreePine, content: TreeTab },
  { id: "decorate", name: "Decorate", icon: Sparkles, content: DecorateTab },
  { id: "lights", name: "Lights", icon: Lightbulb, content: LightsTab },
  { id: "scene", name: "Scene", icon: Mountain, content: SceneTab },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ControlPanel() {
  const { selected, select, undo, redo, canUndo, canRedo } = useTree();
  const [tab, setTab] = useState<TabId>("decorate");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const activeId = selected ? "decorate" : tab;
  const active = TABS.find((item) => item.id === activeId) ?? TABS[0];
  const Content = active.content;

  const open = (id: TabId) => {
    select(null);
    setTab(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = TABS.findIndex((item) => item.id === activeId);
    const next = (index + step + TABS.length) % TABS.length;
    open(TABS[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <aside
      aria-label="Decorating controls"
      className="absolute inset-x-0 bottom-0 flex h-[44dvh] flex-col overflow-hidden rounded-t-2xl bg-background text-foreground shadow-2xl shadow-ink-950/40 min-[900px]:inset-x-auto min-[900px]:top-4 min-[900px]:right-4 min-[900px]:bottom-4 min-[900px]:h-auto min-[900px]:w-[356px] min-[900px]:rounded-2xl"
    >
      <div
        role="tablist"
        aria-label="What to change"
        onKeyDown={onKeyDown}
        className="grid shrink-0 grid-cols-4 border-b border-border px-2"
      >
        {TABS.map((item, i) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(node) => {
                buttons.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={isActive}
              aria-controls="tab-content"
              tabIndex={isActive ? 0 : -1}
              onClick={() => open(item.id)}
              className={`relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full ${isActive ? "font-medium text-primary after:bg-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <item.icon aria-hidden className="size-5" strokeWidth={1.75} />
              {item.name}
            </button>
          );
        })}
      </div>
      <div
        key={activeId}
        role="tabpanel"
        id="tab-content"
        aria-labelledby={`tab-${activeId}`}
        className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5"
      >
        <Content />
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-border px-3 py-2">
        <p className="pl-2 text-[13px] text-muted-foreground">
          Saved on this device
        </p>
        <div className="flex">
          {[
            { name: "Undo", icon: Undo2, run: undo, enabled: canUndo },
            { name: "Redo", icon: Redo2, run: redo, enabled: canRedo },
          ].map((item) => (
            <button
              key={item.name}
              type="button"
              aria-label={item.name}
              title={item.name}
              disabled={!item.enabled}
              onClick={item.run}
              className="grid size-9 place-items-center rounded-md outline-none transition-colors hover:bg-ink-100 focus-visible:ring-2 focus-visible:ring-ring disabled:text-ink-300 disabled:hover:bg-transparent"
            >
              <item.icon aria-hidden className="size-4.5" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
