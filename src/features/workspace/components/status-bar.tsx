"use client";

import { AlertTriangle, GitBranch, ShieldCheck } from "lucide-react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { IDE_SYNC_LABELS } from "@/features/workspace/types";

export function StatusBar() {
  const branch = useWorkspaceStore((state) => state.branch);
  const syncState = useWorkspaceStore((state) => state.syncState);
  const dirty = useWorkspaceStore((state) => state.dirty);
  const conflict = useWorkspaceStore((state) => state.conflict);
  const dirtyCount = Object.values(dirty).filter(Boolean).length;

  return (
    <footer className="flex h-6 shrink-0 items-center justify-between gap-4 border-t border-border bg-surface px-3 text-[10px] text-muted-foreground">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1 text-accent">
          <GitBranch className="h-3 w-3" aria-hidden />
          {branch}
        </span>
        <span>{IDE_SYNC_LABELS[syncState]}</span>
        {dirtyCount > 0 ? (
          <span className="text-warning">
            {dirtyCount} não salvo{dirtyCount > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-success">
            <ShieldCheck className="h-3 w-3" aria-hidden />
            tudo salvo
          </span>
        )}
        {conflict ? (
          <span className="inline-flex items-center gap-1 text-danger">
            <AlertTriangle className="h-3 w-3" aria-hidden />
            conflito em {conflict.path.split("/").at(-1)}
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        <span>0 erros · 2 avisos</span>
        <span>CPU 2 · RAM 4 GB · disco 8 GB</span>
        <span className="hidden sm:inline">Ctrl+S salvar · Ctrl+K paleta</span>
      </div>
    </footer>
  );
}
