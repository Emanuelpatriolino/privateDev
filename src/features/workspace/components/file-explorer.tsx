"use client";

import { File as FileIcon, FolderClosed, FolderOpen, Minus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { useWorkspaceFileTree } from "@/features/workspace/api/workspace-files";
import type { FileNode } from "@/shared/types/core";
import { cn } from "@/shared/utils/cn";

const TreeItem = ({ node, depth }: { node: FileNode; depth: number }) => {
  const [open, setOpen] = useState(depth < 2);
  const activePath = useWorkspaceStore((state) => state.activePath);
  const dirty = useWorkspaceStore((state) => state.dirty);
  const openFile = useWorkspaceStore((state) => state.openFile);

  if (node.type === "dir") {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className={cn(
            "flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
          )}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          aria-expanded={open}
        >
          {open ? (
            <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden />
          ) : (
            <FolderClosed className="h-3.5 w-3.5 shrink-0" aria-hidden />
          )}
          {node.name}
        </button>
        {open
          ? (node.children ?? []).map((child) => (
              <TreeItem key={child.path} node={child} depth={depth + 1} />
            ))
          : null}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openFile(node.path)}
      className={cn(
        "flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-xs transition-colors",
        activePath === node.path
          ? "bg-accent-soft text-accent"
          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
      )}
      style={{ paddingLeft: `${depth * 12 + 8}px` }}
    >
      <FileIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="truncate">{node.name}</span>
      {dirty[node.path] ? (
        <span
          className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-warning"
          aria-label="alterado, não salvo"
        />
      ) : null}
    </button>
  );
};

/**
 * Explorer real (Fase 3): a árvore vem dos arquivos do workspace via
 * /api/v1 — lista plana convertida em hierarquia no cliente.
 */
export function FileExplorer() {
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const { data: tree, isLoading, isError } = useWorkspaceFileTree(workspaceId ?? undefined);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Arquivos
        </span>
        <span className="text-[10px] text-muted-foreground">
          <Minus className="h-3 w-3" aria-hidden />
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {isLoading ? <ListSkeleton rows={6} /> : null}

        {isError ? (
          <EmptyState
            icon={FileIcon}
            title="Não foi possível carregar"
            description="Erro ao listar os arquivos do workspace. Verifique a sessão e tente novamente."
          />
        ) : null}

        {!isLoading && !isError && (tree ?? []).length === 0 ? (
          <EmptyState
            icon={FileIcon}
            title="Workspace vazio"
            description="Nenhum arquivo ainda — o primeiro salvar cria a estrutura no runtime."
          />
        ) : null}

        {!isLoading && !isError
          ? (tree ?? []).map((node) => (
              <TreeItem key={node.path} node={node} depth={0} />
            ))
          : null}
      </div>
    </div>
  );
}
