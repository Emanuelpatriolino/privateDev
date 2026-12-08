import type { ZodType } from "zod";

import { authorize } from "@/server/core/authz/grants";
import type { AccessGrant } from "@/server/core/authz/grants";
import { decideOperation, type OperationKey } from "@/server/core/authz/policy";
import type { AuditRepository } from "@/server/core/audit/ports";
import type { ExecPort } from "@/server/core/exec/ports";
import type {
  CredentialBroker,
  GitPort,
  GitProviderPort,
} from "@/server/core/git/ports";
import type {
  InvitationRepository,
  MembershipRepository,
  OrganizationRepository,
} from "@/server/core/organizations/ports";
import type { ProjectRepository } from "@/server/core/projects/ports";
import type {
  WorkspaceRepository,
  WorkspaceRuntime,
} from "@/server/core/workspaces/ports";
import { InvalidInputError, PendingApprovalError, PermissionDeniedError } from "@/server/core/errors";
import type { Role } from "@/shared/types/core";

/**
 * Contexto de execução dos casos de uso (plano, seção 5.4): o núcleo
 * recebe todas as portas por injeção — sem imports de Next, Prisma ou
 * Docker — e o mesmo pipeline serve API, MCP, modo agente e agente local.
 */
export interface ActorContext {
  kind: "human" | "ai" | "system";
  id: string;
  name: string;
  /** E-mail da sessão Better Auth (humanos). */
  email?: string | undefined;
  /** Provedor de IA quando kind === "ai" (ex.: "ChatGPT", "Claude"). */
  provider?: string | undefined;
  /** Quem delegou a IA (ex.: "Emanuel"). */
  delegatedBy?: string | undefined;
  /** Papel efetivo no escopo da operação (humano: da membership; IA: do delegador). */
  role: Role;
  /** Concessão do agente quando kind === "ai" (Fase 5 liga links e MCP). */
  grant?: AccessGrant | undefined;
}

export interface UseCaseContext {
  actor: ActorContext;
  organizations: OrganizationRepository;
  memberships: MembershipRepository;
  invitations: InvitationRepository;
  projects: ProjectRepository;
  /** Workspaces e runtime de arquivos (Fase 3, ADR-0006). */
  workspaces: WorkspaceRepository;
  runtime: WorkspaceRuntime;
  /** Execução de comandos no runtime (Fase 4, seção 6.6). */
  exec: ExecPort;
  /** Git do workspace, credenciais efêmeras e provedor remoto (Fase 4). */
  git: GitPort;
  credentials: CredentialBroker;
  provider: GitProviderPort;
  audit: AuditRepository;
  /** Geração e hash de tokens (infra usa node:crypto; testes, fakes). */
  tokens: TokenPort;
  /** Relógio injetável: testes fixam o tempo; produção usa Date real. */
  now: () => Date;
}

export interface TokenPort {
  /** Token em claro, mostrado uma única vez a quem convidou. */
  generate: () => string;
  /** Guardado no banco apenas como hash (plano, seção 7.1). */
  hash: (value: string) => string;
}

export interface UseCaseDefinition<TInput, TOutput> {
  /** Nome canônico usado na auditoria e nas ferramentas MCP (1:1). */
  name: string;
  permission: Parameters<typeof authorize>[0]["permission"];
  /** Chave da política humano × IA (seção 6.3) quando aplicável. */
  operation?: OperationKey | undefined;
  input: ZodType<TInput>;
  run: (ctx: UseCaseContext, input: TInput) => Promise<TOutput>;
}

export type UseCase<TOutput> = (
  ctx: UseCaseContext,
  /** Entrada crua da borda: validada por Zod dentro do pipeline. */
  input: unknown,
) => Promise<TOutput>;

/**
 * Pipeline padrão: identificar → autorizar → validar (Zod) → executar.
 * A auditoria é feita dentro de cada caso de uso, com o alvo específico.
 */
export function defineUseCase<TInput, TOutput>(
  definition: UseCaseDefinition<TInput, TOutput>,
): UseCase<TOutput> {
  return async (ctx, rawInput) => {
    // Política primeiro: linhas fixas negam IA antes de qualquer checagem
    // fina de permissão (seção 6.3) e "ask" vira pendência de aprovação.
    if (definition.operation) {
      const decision = decideOperation(definition.operation, {
        kind: ctx.actor.kind,
        role: ctx.actor.role,
      });
      if (decision === "deny") {
        throw new PermissionDeniedError(
          "Operação negada para agentes — linha fixa da política.",
        );
      }
      if (decision === "ask") {
        throw new PendingApprovalError(
          `Operação "${definition.operation}" aguarda aprovação humana.`,
        );
      }
    }
    authorize({
      kind: ctx.actor.kind,
      role: ctx.actor.role,
      grant: ctx.actor.grant,
      permission: definition.permission,
      now: ctx.now(),
    });
    const parsed = definition.input.safeParse(rawInput);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      throw new InvalidInputError(
        `${first?.path.join(".") ?? "input"}: ${first?.message ?? "entrada inválida"}`,
      );
    }
    return definition.run(ctx, parsed.data);
  };
}
