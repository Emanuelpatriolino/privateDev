import type { SyncState } from "@/shared/types/core";

export type LeftView = "explorer" | "search" | "git";
export type BottomTab = "terminal" | "problems" | "output" | "tests";
export type RightTab = "task" | "agents" | "memory";

export interface ConflictState {
  path: string;
  by: string;
  currentBaseHash: string;
}

export interface IdeUiState {
  tabs: string[];
  activePath: string | null;
  dirty: Record<string, boolean>;
  conflict: ConflictState | null;
  leftView: LeftView;
  leftOpen: boolean;
  bottomOpen: boolean;
  bottomTab: BottomTab;
  rightOpen: boolean;
  rightTab: RightTab;
  paletteOpen: boolean;
  branch: string;
  syncState: SyncState;
}

export const IDE_SYNC_LABELS: Record<SyncState, string> = {
  synced: "sincronizado",
  ahead: "2 à frente",
  behind: "1 atrás",
  divergent: "divergente",
  conflict: "conflito",
};
