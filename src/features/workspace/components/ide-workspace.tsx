"use client";

import { useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";

import { ActivityBar } from "@/features/workspace/components/activity-bar";
import { BottomPanel } from "@/features/workspace/components/bottom-panel";
import { CommandPalette } from "@/features/workspace/components/command-palette";
import { EditorArea } from "@/features/workspace/components/editor-area";
import { IdeTopbar } from "@/features/workspace/components/ide-topbar";
import { RightPanel } from "@/features/workspace/components/right-panel";
import { SidePanel } from "@/features/workspace/components/side-panel";
import { StatusBar } from "@/features/workspace/components/status-bar";
import { useIdeShortcuts } from "@/features/workspace/components/use-ide-shortcuts";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

const HANDLE_H =
  "h-1 bg-transparent transition-colors hover:bg-accent/40";
const HANDLE_W =
  "w-1 bg-transparent transition-colors hover:bg-accent/40";

export function IdeWorkspace({ workspaceId }: { workspaceId: string }) {
  useIdeShortcuts();

  const initWorkspace = useWorkspaceStore((state) => state.initWorkspace);
  const hasRealWorkspace = useWorkspaceStore(
    (state) => state.workspaceId !== null,
  );
  const bottomOpen = useWorkspaceStore((state) => state.bottomOpen);
  const rightOpen = useWorkspaceStore((state) => state.rightOpen);
  const receiveExternalChange = useWorkspaceStore(
    (state) => state.receiveExternalChange,
  );
  const [simulated, setSimulated] = useState(false);

  // Liga a IDE ao workspace real da Fase 3 (arquivos via /api/v1).
  useEffect(() => {
    initWorkspace(workspaceId);
  }, [workspaceId, initWorkspace]);

  // Demonstração mockada da concorrência por hash: só no modo sem API.
  useEffect(() => {
    if (simulated || hasRealWorkspace) return;
    const timer = setTimeout(() => {
      receiveExternalChange("src/lib/db.ts", "Claude (Ana)");
      setSimulated(true);
    }, 25_000);
    return () => clearTimeout(timer);
  }, [simulated, receiveExternalChange, hasRealWorkspace]);

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background">
      <IdeTopbar />
      <div className="flex min-h-0 flex-1">
        <ActivityBar />
        <PanelGroup direction="horizontal" autoSaveId="pd-ide-h">
          <SidePanel />
          <Panel minSize={30}>
            <PanelGroup direction="vertical" autoSaveId="pd-ide-v">
              <Panel minSize={20}>
                <EditorArea />
              </Panel>
              {bottomOpen ? (
                <>
                  <PanelResizeHandle className={HANDLE_H} />
                  <Panel defaultSize={28} minSize={12} maxSize={60}>
                    <BottomPanel />
                  </Panel>
                </>
              ) : null}
            </PanelGroup>
          </Panel>
          {rightOpen ? (
            <>
              <PanelResizeHandle className={HANDLE_W} />
              <Panel defaultSize={24} minSize={16} maxSize={36}>
                <RightPanel />
              </Panel>
            </>
          ) : null}
        </PanelGroup>
      </div>
      <StatusBar />
      <CommandPalette />
    </div>
  );
}
