"use client";

import { Panel, PanelResizeHandle } from "react-resizable-panels";

import { FileExplorer } from "@/features/workspace/components/file-explorer";
import { GitChangesPanel } from "@/features/workspace/components/git-changes-panel";
import { SearchPanel } from "@/features/workspace/components/search-panel";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { cn } from "@/shared/utils/cn";

const VIEW_TITLES = {
  explorer: "Explorer",
  search: "Busca",
  git: "Git",
} as const;

export function SidePanel() {
  const leftView = useWorkspaceStore((state) => state.leftView);
  const leftOpen = useWorkspaceStore((state) => state.leftOpen);

  if (!leftOpen) return null;

  return (
    <>
      <Panel defaultSize={22} minSize={14} maxSize={40} className="hidden md:block">
        <section
          aria-label={VIEW_TITLES[leftView]}
          className="h-full min-w-0 border-r border-border bg-surface"
        >
          {leftView === "explorer" ? <FileExplorer /> : null}
          {leftView === "search" ? <SearchPanel /> : null}
          {leftView === "git" ? <GitChangesPanel /> : null}
        </section>
      </Panel>
      <PanelResizeHandle
        className={cn(
          "w-1 bg-transparent transition-colors hover:bg-accent/40",
          "hidden md:block",
        )}
      />
    </>
  );
}
