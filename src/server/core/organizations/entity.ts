/**
 * Entidades de organização e membro (Fase 1). Datas ficam como Date no
 * núcleo; adaptadores convertem para DTOs (strings ISO) na borda HTTP.
 */
export interface OrganizationEntity {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
}

export interface MembershipEntity {
  id: string;
  orgId: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: "owner" | "admin" | "developer" | "reviewer" | "viewer";
  createdAt: Date;
}

export interface InvitationEntity {
  id: string;
  orgId: string;
  email: string;
  role: "owner" | "admin" | "developer" | "reviewer" | "viewer";
  expiresAt: Date;
  createdAt: Date;
  consumedAt: Date | null;
}

/** Retorno do convite: o token em claro existe uma única vez, na criação. */
export interface CreatedInvitation {
  invitation: InvitationEntity;
  /** Enviado por e-mail; guardado no banco apenas como hash. */
  token: string;
}
