"use client";

import { RefreshCcw, TriangleAlert, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { FileCode2 } from "lucide-react";
import { EditorTabs } from "@/features/workspace/components/editor-tabs";
import { MonacoPane } from "@/features/workspace/components/monaco-pane";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
function ConflictBanner() {
  const conflict = useWorkspaceStore((state) => state.conflict);
  const reloadConflict = useWorkspaceStore((state) => state.reloadConflict);
  const dismissConflict = useWorkspaceStore((state) => state.dismissConflict);

  if (!conflict) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-warning/40 bg-warning/10 px-4 py-2.5 text-xs">
      <TriangleAlert className="h-4 w-4 shrink-0 text-warning" aria-hidden />
      <span>
        <span className="font-medium">Arquivo alterado por {conflict.by}</span>{" "}
        depois da sua última versão. A edição está bloqueada até você decidir.
      </span>
      <div className="ml-auto flex items-center gap-2">
        <Button size="sm" variant="secondary" onClick={reloadConflict}>
          <RefreshCcw className="h-3.5 w-3.5" aria-hidden />
          Recarregar versão atual
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            window.alert(
              "O diff lado a lado compara sua versão salva com a versão do outro ator (visual completo chega com o backend).",
            )
          }
        >
          Comparar diff
        </Button>
        <button
          type="button"
          onClick={dismissConflict}
          aria-label="Dispensar aviso"
          className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function EditorArea() {
  const activePath = useWorkspaceStore((state) => state.activePath);

  return (
    <section
      className="flex h-full min-h-0 flex-1 flex-col"
      aria-label="Editor"
    >
      <EditorTabs />
      <ConflictBanner />
      {activePath ? (
        <div className="min-h-0 flex-1">
          <MonacoPane path={activePath} />
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            icon={FileCode2}
            title="Nenhum arquivo aberto"
            description="Abra um arquivo pelo explorer ou use a paleta de comandos (Ctrl+K)."
          />
        </div>
      )}
    </section>
  );
}
