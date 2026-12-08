"use client";

import { create } from "zustand";

import {
  readFile,
  saveFile,
  simulateExternalChange,
} from "@/features/workspace/api/file-store";
import {
  readWorkspaceFile,
  saveWorkspaceFile,
  type SaveResult,
} from "@/features/workspace/api/workspace-files";
import type {
  BottomTab,
  ConflictState,
  IdeUiState,
  LeftView,
  RightTab,
} from "@/features/workspace/types";

interface WorkspaceStore extends IdeUiState {
  /** Workspace real da Fase 3; null mantém o comportamento mockado. */
  workspaceId: string | null;
  loadingFile: Record<string, boolean>;
  contents: Record<string, string>;
  baseHashes: Record<string, string>;
  initWorkspace: (workspaceId: string) => void;
  openFile: (path: string) => void;
  closeTab: (path: string) => void;
  setActive: (path: string) => void;
  updateContent: (path: string, content: string) => void;
  save: (path: string) => void;
  saveAll: () => void;
  receiveExternalChange: (path: string, by: string) => void;
  reloadConflict: () => void;
  dismissConflict: () => void;
  setLeftView: (view: LeftView) => void;
  toggleLeft: () => void;
  setBottomTab: (tab: BottomTab) => void;
  toggleBottom: () => void;
  setRightTab: (tab: RightTab) => void;
  toggleRight: () => void;
  setPaletteOpen: (open: boolean) => void;
}

type StoreSet = (
  partial:
    | WorkspaceStore
    | Partial<WorkspaceStore>
    | ((state: WorkspaceStore) => WorkspaceStore | Partial<WorkspaceStore>),
) => void;
type StoreGet = () => WorkspaceStore;

const initialFile = readFile("src/lib/db.ts");

const initialState = {
  workspaceId: null,
  loadingFile: {},
  tabs: initialFile ? ["src/lib/db.ts"] : [],
  activePath: initialFile ? ("src/lib/db.ts" as string | null) : null,
  contents: initialFile
    ? { "src/lib/db.ts": initialFile.content }
    : {},
  baseHashes: initialFile
    ? { "src/lib/db.ts": initialFile.baseHash }
    : {},
  dirty: {},
  conflict: null,
  leftView: "explorer" as LeftView,
  leftOpen: true,
  bottomOpen: true,
  bottomTab: "terminal" as BottomTab,
  rightOpen: true,
  rightTab: "agents" as RightTab,
  paletteOpen: false,
  branch: "ws/emanuel-main",
  syncState: "ahead" as IdeUiState["syncState"],
};

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  ...initialState,
  initWorkspace: (workspaceId) => initWorkspaceAction(set, workspaceId),
  openFile: (path) => openFileAction(set, get, path),
  closeTab: (path) => closeTabAction(set, path),
  setActive: (path) => set({ activePath: path }),
  updateContent: (path, content) =>
    set((state) => ({
      contents: { ...state.contents, [path]: content },
      dirty: { ...state.dirty, [path]: true },
    })),
  save: (path) => saveAction(set, get, path),
  saveAll: () => {
    for (const path of get().tabs) {
      if (get().dirty[path]) get().save(path);
    }
  },
  receiveExternalChange: (path, by) =>
    externalChangeAction(set, get, path, by),
  reloadConflict: () => reloadConflictAction(set, get),
  dismissConflict: () => set({ conflict: null }),
  setLeftView: (view) => set({ leftView: view, leftOpen: true }),
  toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
  setBottomTab: (tab) => set({ bottomTab: tab, bottomOpen: true }),
  toggleBottom: () => set((state) => ({ bottomOpen: !state.bottomOpen })),
  setRightTab: (tab) => set({ rightTab: tab, rightOpen: true }),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
}));

function withTab(tabs: string[], path: string): string[] {
  return tabs.includes(path) ? tabs : [...tabs, path];
}

function withoutKey(
  record: Record<string, boolean>,
  key: string,
): Record<string, boolean> {
  const next = { ...record };
  delete next[key];
  return next;
}

function initWorkspaceAction(set: StoreSet, workspaceId: string): void {
  set((current) => {
    if (current.workspaceId === workspaceId) return {};
    // IDE real: parte sem arquivo aberto — o explorer traz a árvore da API.
    return {
      workspaceId,
      tabs: [],
      activePath: null,
      contents: {},
      baseHashes: {},
      dirty: {},
      conflict: null,
    };
  });
}

function openFileAction(set: StoreSet, get: StoreGet, path: string): void {
  const state = get();
  if (state.workspaceId) {
    // Cache: arquivo já carregado e sem edição local abre na hora.
    if (state.contents[path] !== undefined && !state.dirty[path]) {
      set({ tabs: withTab(state.tabs, path), activePath: path });
      return;
    }
    set({
      loadingFile: { ...state.loadingFile, [path]: true },
      tabs: withTab(state.tabs, path),
      activePath: path,
    });
    readWorkspaceFile(state.workspaceId, path)
      .then((record) => {
        set((current) => ({
          contents: { ...current.contents, [path]: record.content },
          baseHashes: { ...current.baseHashes, [path]: record.baseHash },
          loadingFile: withoutKey(current.loadingFile, path),
        }));
      })
      .catch(() => {
        set((current) => ({
          loadingFile: withoutKey(current.loadingFile, path),
        }));
      });
    return;
  }
  if (!state.contents[path]) {
    const record = readFile(path);
    if (!record) return;
    set({
      contents: { ...state.contents, [path]: record.content },
      baseHashes: { ...state.baseHashes, [path]: record.baseHash },
    });
  }
  set({ tabs: withTab(state.tabs, path), activePath: path });
}

function closeTabAction(set: StoreSet, path: string): void {
  set((state) => {
    const tabs = state.tabs.filter((tab) => tab !== path);
    return {
      tabs,
      activePath:
        state.activePath === path ? (tabs.at(-1) ?? null) : state.activePath,
    };
  });
}

function applySaveResult(
  set: StoreSet,
  path: string,
  result: SaveResult,
  by: string,
): void {
  set((current) => {
    if (result.ok) {
      return {
        baseHashes: { ...current.baseHashes, [path]: result.baseHash },
        dirty: { ...current.dirty, [path]: false },
        conflict: current.conflict?.path === path ? null : current.conflict,
      };
    }
    return {
      conflict: { path, by, currentBaseHash: result.currentBaseHash },
    };
  });
}

function saveAction(set: StoreSet, get: StoreGet, path: string): void {
  const state = get();
  const content = state.contents[path];
  const baseHash = state.baseHashes[path];
  if (!content || baseHash === undefined) return;
  if (state.workspaceId) {
    saveWorkspaceFile(state.workspaceId, path, content, baseHash)
      .then((result) => applySaveResult(set, path, result, "outro ator"))
      .catch(() => undefined);
    return;
  }
  applySaveResult(set, path, saveFile(path, content, baseHash), "Claude (Ana)");
}

function externalChangeAction(
  set: StoreSet,
  get: StoreGet,
  path: string,
  by: string,
): void {
  const state = get();
  if (state.workspaceId) {
    // Real: relê o arquivo do runtime; conflito só se o disco divergiu.
    readWorkspaceFile(state.workspaceId, path)
      .then((record) => {
        set((current) => ({
          baseHashes: { ...current.baseHashes, [path]: record.baseHash },
          contents:
            !current.dirty[path] && current.contents[path] !== undefined
              ? { ...current.contents, [path]: record.content }
              : current.contents,
          conflict:
            current.tabs.includes(path) && !current.dirty[path]
              ? { path, by, currentBaseHash: record.baseHash }
              : current.conflict,
        }));
      })
      .catch(() => undefined);
    return;
  }
  const current = simulateExternalChange(path);
  if (!current) return;
  set((state) => ({
    baseHashes: { ...state.baseHashes, [path]: current },
    conflict:
      state.tabs.includes(path) && !state.dirty[path]
        ? { path, by, currentBaseHash: current }
        : state.conflict,
  }));
}

function reloadConflictAction(set: StoreSet, get: StoreGet): void {
  const { conflict } = get();
  if (!conflict) return;
  const state = get();
  if (state.workspaceId) {
    readWorkspaceFile(state.workspaceId, conflict.path)
      .then((record) => {
        set((current) => ({
          contents: { ...current.contents, [conflict.path]: record.content },
          baseHashes: {
            ...current.baseHashes,
            [conflict.path]: record.baseHash,
          },
          dirty: { ...current.dirty, [conflict.path]: false },
          conflict: null,
        }));
      })
      .catch(() => undefined);
    return;
  }
  const record = readFile(conflict.path);
  if (!record) return;
  set((state) => ({
    contents: { ...state.contents, [conflict.path]: record.content },
    baseHashes: { ...state.baseHashes, [conflict.path]: record.baseHash },
    dirty: { ...state.dirty, [conflict.path]: false },
    conflict: null,
  }));
}

export type { ConflictState };
