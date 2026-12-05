"use client";

import { create } from "zustand";

import {
  readFile,
  saveFile,
  simulateExternalChange,
} from "@/features/workspace/api/file-store";
import type {
  BottomTab,
  ConflictState,
  IdeUiState,
  LeftView,
  RightTab,
} from "@/features/workspace/types";

interface WorkspaceStore extends IdeUiState {
  contents: Record<string, string>;
  baseHashes: Record<string, string>;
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

const initialFile = readFile("src/lib/db.ts");

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  tabs: initialFile ? ["src/lib/db.ts"] : [],
  activePath: initialFile ? "src/lib/db.ts" : null,
  contents: initialFile
    ? { "src/lib/db.ts": initialFile.content }
    : {},
  baseHashes: initialFile
    ? { "src/lib/db.ts": initialFile.baseHash }
    : {},
  dirty: {},
  conflict: null,
  leftView: "explorer",
  leftOpen: true,
  bottomOpen: true,
  bottomTab: "terminal",
  rightOpen: true,
  rightTab: "agents",
  paletteOpen: false,
  branch: "ws/emanuel-main",
  syncState: "ahead",

  openFile: (path) => {
    const state = get();
    if (!state.contents[path]) {
      const record = readFile(path);
      if (!record) return;
      set({
        contents: { ...state.contents, [path]: record.content },
        baseHashes: { ...state.baseHashes, [path]: record.baseHash },
      });
    }
    set({
      tabs: state.tabs.includes(path)
        ? state.tabs
        : [...state.tabs, path],
      activePath: path,
    });
  },

  closeTab: (path) => {
    const state = get();
    const tabs = state.tabs.filter((tab) => tab !== path);
    set({
      tabs,
      activePath:
        state.activePath === path ? (tabs.at(-1) ?? null) : state.activePath,
    });
  },

  setActive: (path) => set({ activePath: path }),

  updateContent: (path, content) =>
    set((state) => ({
      contents: { ...state.contents, [path]: content },
      dirty: { ...state.dirty, [path]: true },
    })),

  save: (path) => {
    const state = get();
    const content = state.contents[path];
    const baseHash = state.baseHashes[path];
    if (!content || !baseHash) return;
    const result = saveFile(path, content, baseHash);
    if (result.ok) {
      set({
        baseHashes: { ...state.baseHashes, [path]: result.baseHash },
        dirty: { ...state.dirty, [path]: false },
        conflict: null,
      });
    } else {
      set({
        conflict: {
          path,
          by: "Claude (Ana)",
          currentBaseHash: result.currentBaseHash,
        },
      });
    }
  },

  saveAll: () => {
    for (const path of get().tabs) {
      if (get().dirty[path]) get().save(path);
    }
  },

  receiveExternalChange: (path, by) => {
    const current = simulateExternalChange(path);
    if (!current) return;
    set((state) => ({
      baseHashes: { ...state.baseHashes, [path]: current },
      conflict:
        state.tabs.includes(path) && !state.dirty[path]
          ? { path, by, currentBaseHash: current }
          : state.conflict,
    }));
  },

  reloadConflict: () => {
    const { conflict } = get();
    if (!conflict) return;
    const record = readFile(conflict.path);
    if (!record) return;
    set((state) => ({
      contents: { ...state.contents, [conflict.path]: record.content },
      baseHashes: { ...state.baseHashes, [conflict.path]: record.baseHash },
      dirty: { ...state.dirty, [conflict.path]: false },
      conflict: null,
    }));
  },

  dismissConflict: () => set({ conflict: null }),

  setLeftView: (view) => set({ leftView: view, leftOpen: true }),
  toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
  setBottomTab: (tab) => set({ bottomTab: tab, bottomOpen: true }),
  toggleBottom: () => set((state) => ({ bottomOpen: !state.bottomOpen })),
  setRightTab: (tab) => set({ rightTab: tab, rightOpen: true }),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
}));

export type { ConflictState };
