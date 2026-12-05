"use client";

import { FolderTree, GitCompareArrows, Search } from "lucide-react";
import { cn } from "@/shared/utils/cn";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

const VIEWS = [
  { key: "explorer", label: "Explorer", icon: FolderTree },
  { key: "search", label: "Busca", icon: Search },
  { key: "git", label: "Mudanças Git", icon: GitCompareArrows },
] as const;

export function ActivityBar() {
  const leftView = useWorkspaceStore((state) => state.leftView);
  const setLeftView = useWorkspaceStore((state) => state.setLeftView);
  const leftOpen = useWorkspaceStore((state) => state.leftOpen);

  return (
    <nav
      aria-label="Barra de atividades"
      className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-border bg-surface py-2"
    >
      {VIEWS.map((view) => (
        <button
          key={view.key}
          type="button"
          aria-label={view.label}
          onClick={() => setLeftView(view.key)}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-md transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
            leftView === view.key && leftOpen
              ? "bg-accent-soft text-accent"
              : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
          )}
        >
          <view.icon className="h-4.5 w-4.5" aria-hidden />
        </button>
      ))}
    </nav>
  );
}
