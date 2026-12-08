/**
 * Domínio de workspaces e arquivos (Fase 3). O barrel é a fachada pública:
 * o resto do código importa só por aqui (plano, seção 12).
 */
export type {
  FileContentEntity,
  FileEntryEntity,
  WorkspaceEntity,
  WorkspaceStatus,
} from "@/server/core/workspaces/entity";
export type {
  WorkspaceRepository,
  WorkspaceRuntime,
} from "@/server/core/workspaces/ports";
export { createWorkspace } from "@/server/core/workspaces/use-cases/create-workspace";
export { listFiles } from "@/server/core/workspaces/use-cases/list-files";
export { listWorkspaces } from "@/server/core/workspaces/use-cases/list-workspaces";
export { readFile } from "@/server/core/workspaces/use-cases/read-file";
export { saveFile } from "@/server/core/workspaces/use-cases/save-file";
