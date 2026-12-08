"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { flattenFiles, FILE_TREE } from "@/mocks/files";
import { flattenPaths } from "@/features/workspace/api/file-tree";
import { useWorkspaceFileTree } from "@/features/workspace/api/workspace-files";

/**
 * Paleta de comandos (Fase 3, continuação): lista os arquivos reais do
 * workspace quando há API; sobre os mocks no modo demonstração.
 */
export function CommandPalette() {
  const router = useRouter();
  const open = useWorkspaceStore((state) => state.paletteOpen);
  const setPaletteOpen = useWorkspaceStore((state) => state.setPaletteOpen);
  const openFile = useWorkspaceStore((state) => state.openFile);
  const saveAll = useWorkspaceStore((state) => state.saveAll);
  const setBottomTab = useWorkspaceStore((state) => state.setBottomTab);
  const setRightTab = useWorkspaceStore((state) => state.setRightTab);
  const workspaceId = useWorkspaceStore((state) => state.workspaceId);
  const { data: tree } = useWorkspaceFileTree(workspaceId ?? undefined);

  const files = useMemo(() => {
    if (workspaceId) {
      return flattenPaths(tree ?? []).map((path) => ({
        path,
        name: path.split("/").at(-1) ?? path,
      }));
    }
    return flattenFiles(FILE_TREE).filter((node) => node.type === "file");
  }, [workspaceId, tree]);

  const runCommandAction = (action: () => void) => {
    setPaletteOpen(false);
    action();
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setPaletteOpen}
      label="Paleta de comandos"
      className="fixed left-1/2 top-24 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
      overlayClassName="fixed inset-0 z-40 bg-overlay"
    >
      <Command.Input
        placeholder="Buscar arquivos e comandos..."
        className="w-full border-b border-border bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground"
      />
      <Command.List className="max-h-80 overflow-y-auto p-1.5">
        <Command.Empty className="p-3 text-xs text-muted-foreground">
          Nada encontrado.
        </Command.Empty>

        <Command.Group
          heading="Arquivos"
          className="px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground [&_[cmdk-item]]:text-sm [&_[cmdk-item]]:font-normal [&_[cmdk-item]]:normal-case [&_[cmdk-item]]:tracking-normal"
        >
          {files.map((file) => (
            <Command.Item
              key={file.path}
              value={file.path}
              onSelect={() => runCommandAction(() => openFile(file.path))}
              className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground"
            >
              <span className="font-mono">{file.path}</span>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group
          heading="Comandos Git e painéis"
          className="mt-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground [&_[cmdk-item]]:text-sm [&_[cmdk-item]]:font-normal [&_[cmdk-item]]:normal-case [&_[cmdk-item]]:tracking-normal"
        >
          <Command.Item
            onSelect={() => runCommandAction(saveAll)}
            className="rounded-md px-3 py-2 text-xs data-[selected=true]:bg-surface-2"
          >
            Salvar todos os arquivos (não é commit)
          </Command.Item>
          <Command.Item
            onSelect={() =>
              runCommandAction(() => setBottomTab("terminal"))
            }
            className="rounded-md px-3 py-2 text-xs data-[selected=true]:bg-surface-2"
          >
            Focar terminal
          </Command.Item>
          <Command.Item
            onSelect={() =>
              runCommandAction(() => setRightTab("agents"))
            }
            className="rounded-md px-3 py-2 text-xs data-[selected=true]:bg-surface-2"
          >
            Ver atividade dos agentes
          </Command.Item>
          <Command.Item
            onSelect={() =>
              runCommandAction(() => {
                router.push("/projects/proj-youlinkup/git");
              })
            }
            className="rounded-md px-3 py-2 text-xs data-[selected=true]:bg-surface-2"
          >
            Abrir tela de Git e sincronização
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
