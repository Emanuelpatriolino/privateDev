"use client";

import { useEffect } from "react";

import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

/** Ctrl+S salvar (com preventDefault) e Ctrl+K paleta de comandos. */
export function useIdeShortcuts() {
  const saveAll = useWorkspaceStore((state) => state.saveAll);
  const dirty = useWorkspaceStore((state) => state.dirty);
  const save = useWorkspaceStore((state) => state.save);
  const activePath = useWorkspaceStore((state) => state.activePath);
  const setPaletteOpen = useWorkspaceStore((state) => state.setPaletteOpen);
  const paletteOpen = useWorkspaceStore((state) => state.paletteOpen);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        if (activePath && dirty[activePath]) {
          save(activePath);
        } else {
          saveAll();
        }
        return;
      }
      if (key === "k") {
        event.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activePath, dirty, save, saveAll, paletteOpen, setPaletteOpen]);
}
