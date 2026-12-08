import { z } from "zod";

/**
 * Contratos de Git (Fase 4, seção 6.7): status, commit, push,
 * sincronização, PR e status de CI. Credenciais nunca cruzam a borda
 * HTTP — o broker as injeta apenas dentro do servidor; o cliente vê
 * só resultados.
 */

export const gitChangeDtoSchema = z.object({
  path: z.string(),
  status: z.enum([
    "added",
    "modified",
    "deleted",
    "renamed",
    "untracked",
    "conflicted",
  ]),
});

export const gitStatusDtoSchema = z.object({
  branch: z.string(),
  ahead: z.number().int().min(0),
  behind: z.number().int().min(0),
  changes: z.array(gitChangeDtoSchema).max(500),
});

export const commitChangesInputSchema = z.object({
  workspaceId: z.string().min(1),
  message: z.string().min(3, "Descreva o commit").max(200, "Mensagem longa demais"),
});

export const commitResultDtoSchema = z.object({
  hash: z.string(),
  message: z.string(),
  changedFiles: z.number().int().min(0),
});

export const pushResultDtoSchema = z.object({
  branch: z.string(),
  remote: z.string(),
  pushedCommits: z.number().int().min(0),
});

export const syncResultDtoSchema = z.object({
  branch: z.string(),
  pulledCommits: z.number().int().min(0),
});

export const createPullRequestInputSchema = z.object({
  workspaceId: z.string().min(1),
  title: z.string().min(3, "Descreva o PR").max(120, "Título longo demais"),
  body: z.string().max(2000).optional(),
});

export const pullRequestDtoSchema = z.object({
  number: z.number().int(),
  url: z.string(),
  state: z.string(),
});

export const commitStatusDtoSchema = z.object({
  state: z.enum(["pending", "success", "failure", "unknown"]),
  description: z.string(),
});

export type GitChangeDto = z.infer<typeof gitChangeDtoSchema>;
export type GitStatusDto = z.infer<typeof gitStatusDtoSchema>;
export type CommitChangesInput = z.infer<typeof commitChangesInputSchema>;
export type CommitResultDto = z.infer<typeof commitResultDtoSchema>;
export type PushResultDto = z.infer<typeof pushResultDtoSchema>;
export type SyncResultDto = z.infer<typeof syncResultDtoSchema>;
export type CreatePullRequestInput = z.infer<typeof createPullRequestInputSchema>;
export type PullRequestDto = z.infer<typeof pullRequestDtoSchema>;
export type CommitStatusDto = z.infer<typeof commitStatusDtoSchema>;
