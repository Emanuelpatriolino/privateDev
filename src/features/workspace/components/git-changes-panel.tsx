"use client";

import { FilePlus2, FileMinus2, FilePen } from "lucide-react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

export function GitChangesPanel() {
  const dirty = useWorkspaceStore((state) => state.dirty);
  const tabs = useWorkspaceStore((state) => state.tabs);
  const openFile = useWorkspaceStore((state) => state.openFile);
  const changed = tabs.filter((path) => dirty[path]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-3 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Mudanças (não commitadas)
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {changed.length === 0 ? (
          <p className="px-2 py-1 text-[11px] text-muted-foreground">
            Nenhuma alteração não salva. Edite um arquivo e ele aparece aqui
            antes do commit.
          </p>
        ) : (
          changed.map((path) => (
            <button
              key={path}
              type="button"
              onClick={() => openFile(path)}
              className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-xs text-warning transition-colors hover:bg-surface-2"
            >
              <FilePen className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate font-mono">{path}</span>
            </button>
          ))
        )}
      </div>
      <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <FilePlus2 className="h-3 w-3" aria-hidden />
          criar / <FileMinus2 className="h-3 w-3" aria-hidden /> excluir entram
          aqui também após o backend
        </span>
      </div>
    </div>
  );
}
