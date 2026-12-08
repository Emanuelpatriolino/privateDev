import { z } from "zod";

/**
 * Contratos de workspaces e arquivos (Fase 3, seção 6 do plano).
 * Arquivos vivem no runtime (fs/contêiner); o banco guarda só o workspace.
 * Toda escrita exige baseHash: salvar é seguro só contra o conteúdo que
 * o cliente realmente leu (concorrência por hash).
 */

export const WORKSPACE_STATUSES = ["creating", "ready", "error", "stopped"] as const;

export const workspaceDtoSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  ownerId: z.string().min(1),
  ownerName: z.string().min(1),
  branch: z.string().min(1),
  status: z.enum(WORKSPACE_STATUSES),
  containerRef: z.string().nullable(),
  createdAt: z.string(),
});

export const fileEntryDtoSchema = z.object({
  path: z.string().min(1),
  hash: z.string().min(1),
  size: z.number().int().min(0),
});

export const fileContentDtoSchema = fileEntryDtoSchema.extend({
  content: z.string(),
});

export const BRANCH_PATTERN = /^[A-Za-z0-9._\-/]+$/;

export const createWorkspaceInputSchema = z.object({
  projectId: z.string().min(1),
  /** Padrão: branch padrão do projeto. */
  branch: z
    .string()
    .min(1)
    .max(200)
    .regex(BRANCH_PATTERN, "Branch com caracteres inválidos")
    .optional(),
});

export const listWorkspacesInputSchema = z.object({
  projectId: z.string().min(1),
});

export const listFilesInputSchema = z.object({
  workspaceId: z.string().min(1),
});

export const readFileInputSchema = z.object({
  workspaceId: z.string().min(1),
  path: z.string().min(1).max(500),
});

/**
 * baseHash vazio significa "arquivo novo"; divergente do hash atual do
 * disco vira 409 — outro ator alterou o arquivo primeiro.
 */
export const saveFileInputSchema = z.object({
  workspaceId: z.string().min(1),
  path: z.string().min(1).max(500),
  content: z.string().max(1_000_000, "Arquivo acima de 1 MB"),
  baseHash: z.string().max(64),
});

export type WorkspaceDto = z.infer<typeof workspaceDtoSchema>;
export type FileEntryDto = z.infer<typeof fileEntryDtoSchema>;
export type FileContentDto = z.infer<typeof fileContentDtoSchema>;
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceInputSchema>;
export type ListWorkspacesInput = z.infer<typeof listWorkspacesInputSchema>;
export type ListFilesInput = z.infer<typeof listFilesInputSchema>;
export type ReadFileInput = z.infer<typeof readFileInputSchema>;
export type SaveFileInput = z.infer<typeof saveFileInputSchema>;
