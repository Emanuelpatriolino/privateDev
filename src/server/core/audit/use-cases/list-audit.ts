import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { listAuditInputSchema } from "@/shared/contracts/audit";

const DEFAULT_LIMIT = 50;

/**
 * Leitura da auditoria por organização (filtro opcional por projeto).
 * Somente inclusão: não há rota de edição nem exclusão, por desenho.
 */
export const listAuditEvents = defineUseCase({
  name: "audit.list",
  permission: "project.read",
  input: listAuditInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }
    const events = await ctx.audit.listByOrg(
      input.orgId,
      input.limit ?? DEFAULT_LIMIT,
    );
    const scoped = input.projectId
      ? events.filter((event) => event.projectId === input.projectId)
      : events;
    return scoped.map((event) => ctx.audit.toDto(event));
  },
});
