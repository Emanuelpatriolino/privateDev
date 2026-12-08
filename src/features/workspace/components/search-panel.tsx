"use client";

import { File as FileIcon, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { searchFiles } from "@/features/workspace/api/file-store";
import { flattenPaths } from "@/features/workspace/api/file-tree";
import { useWorkspaceFileTree } from "@/features/workspace/api/workspace-files";

/**
 * Busca da IDE (Fase 3, continuação): sobre a árvore real do workspace
 * quando há API; sobre os mocks no modo demonstração. Busca por caminho —
 * busca por conteúdo chega com a Fase 4/5.
 */
export function SearchPanel() {
  const [term, setTerm] = useState("");
  const openFile = useWorkspaceStore((state) => state.openFile);
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const { data: tree } = useWorkspaceFileTree(workspaceId ?? undefined);

  const results = useMemo(() => {
    const needle = term.trim().toLowerCase();
    if (!needle) return [];
    if (workspaceId) {
      return flattenPaths(tree ?? [])
        .filter((path) => path.toLowerCase().includes(needle))
        .slice(0, 50)
        .map((path) => ({ path, name: path.split("/").at(-1) ?? path }));
    }
    return searchFiles(term);
  }, [term, workspaceId, tree]);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-3 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Busca
        </span>
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar no código..."
            aria-label="Buscar no código"
            className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {term.trim() === "" ? (
          <p className="px-2 py-1 text-[11px] text-muted-foreground">
            Digite para buscar arquivos do projeto.
          </p>
        ) : results.length === 0 ? (
          <p className="px-2 py-1 text-[11px] text-muted-foreground">
            Nenhum arquivo corresponde a “{term}”.
          </p>
        ) : (
          results.map((file) => (
            <button
              key={file.path}
              type="button"
              onClick={() => openFile(file.path)}
              className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <FileIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{file.path}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
