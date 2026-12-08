import type {
  InvitationEntity,
  MembershipEntity,
  OrganizationEntity,
} from "@/server/core/organizations/entity";

/**
 * Portas de organização. Implementações ficam em infra (Prisma); o núcleo
 * só enxerga estas interfaces — ORM trocável (ADR-0007). Toda consulta
 * recebe orgId quando aplicável: isolamento por organização é invariante.
 */
export interface OrganizationRepository {
  create(input: { name: string; slug: string }): Promise<OrganizationEntity>;
  findById(id: string): Promise<OrganizationEntity | null>;
  findBySlug(slug: string): Promise<OrganizationEntity | null>;
}

export interface MembershipRepository {
  create(input: {
    orgId: string;
    userId: string;
    role: MembershipEntity["role"];
  }): Promise<MembershipEntity>;
  findById(membershipId: string): Promise<MembershipEntity | null>;
  findByOrgAndUser(orgId: string, userId: string): Promise<MembershipEntity | null>;
  countByOrgAndRole(orgId: string, role: MembershipEntity["role"]): Promise<number>;
  /** Total de membros ativos da organização (dashboard e /me). */
  countByOrg(orgId: string): Promise<number>;
  /** Organizações do usuário autenticado, com o papel em cada uma. */
  listByUser(userId: string): Promise<MembershipEntity[]>;
  updateRole(membershipId: string, role: MembershipEntity["role"]): Promise<MembershipEntity>;
  remove(membershipId: string): Promise<void>;
  listByOrg(orgId: string): Promise<MembershipEntity[]>;
}

export interface InvitationRepository {
  create(input: {
    orgId: string;
    email: string;
    role: InvitationEntity["role"];
    tokenHash: string;
    expiresAt: Date;
  }): Promise<InvitationEntity>;
  findByEmailAndOrg(email: string, orgId: string): Promise<InvitationEntity | null>;
  /** Lookup por hash — o token em claro nunca é consultado nem listado. */
  findByTokenHash(tokenHash: string): Promise<InvitationEntity | null>;
  /** Marca o convite como consumido no instante da aceitação. */
  markConsumed(invitationId: string, consumedAt: Date): Promise<void>;
  /** Convites não consumidos da organização — painel de pendências. */
  listPendingByOrg(orgId: string): Promise<InvitationEntity[]>;
  findById(invitationId: string): Promise<InvitationEntity | null>;
  /** Revogação remove o registro: o token deixa de valer imediatamente. */
  revoke(invitationId: string): Promise<void>;
}
