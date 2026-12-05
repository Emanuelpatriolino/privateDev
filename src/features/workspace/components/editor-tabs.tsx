"use client";

import { PanelLeft, PanelRight, SquareTerminal, X } from "lucide-react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { cn } from "@/shared/utils/cn";

export function EditorTabs() {
  const tabs = useWorkspaceStore((state) => state.tabs);
  const activePath = useWorkspaceStore((state) => state.activePath);
  const dirty = useWorkspaceStore((state) => state.dirty);
  const setActive = useWorkspaceStore((state) => state.setActive);
  const closeTab = useWorkspaceStore((state) => state.closeTab);
  const toggleLeft = useWorkspaceStore((state) => state.toggleLeft);
  const toggleRight = useWorkspaceStore((state) => state.toggleRight);
  const toggleBottom = useWorkspaceStore((state) => state.toggleBottom);
  const bottomOpen = useWorkspaceStore((state) => state.bottomOpen);

  return (
    <div className="flex h-9 shrink-0 items-center justify-between border-b border-border bg-surface">
      <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {tabs.map((path) => {
          const name = path.split("/").at(-1) ?? path;
          const active = path === activePath;
          return (
            <div
              key={path}
              className={cn(
                "group flex shrink-0 items-center gap-2 border-r border-border px-3 text-xs transition-colors",
                active
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:bg-surface-2",
              )}
            >
              <button
                type="button"
                onClick={() => setActive(path)}
                className="flex items-center gap-2 py-2"
              >
                <span className="font-mono">{name}</span>
                {dirty[path] ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-label="não salvo" />
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => closeTab(path)}
                aria-label={`Fechar ${name}`}
                className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center gap-0.5 border-l border-border px-2">
        <button
          type="button"
          onClick={toggleLeft}
          aria-label="Alternar painel lateral"
          className="rounded p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          <PanelLeft className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={toggleBottom}
          aria-label="Alternar painel inferior"
          className={cn(
            "rounded p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground",
            bottomOpen && "text-accent",
          )}
        >
          <SquareTerminal className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={toggleRight}
          aria-label="Alternar painel direito"
          className="rounded p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          <PanelRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
