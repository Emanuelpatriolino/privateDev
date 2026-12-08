"use client";

import { authClient } from "@/lib/auth-client";
import type { Actor } from "@/shared/types/core";

export type SessionStatus = "loading" | "authenticated" | "unauthenticated";

export interface SessionState {
  /** Identidade humana da sessão Better Auth (nulo enquanto carrega/sem sessão). */
  actor: Actor | null;
  email: string | null;
  status: SessionStatus;
}

/**
 * Sessão real via Better Auth (Fase 2). O papel efetivo não mora na sessão:
 * é resolvido por escopo (membership) nos hooks de organização/projeto.
 */
export function useSession(): SessionState {
  const { data, isPending } = authClient.useSession();
  if (isPending) {
    return { actor: null, email: null, status: "loading" };
  }
  const user = data?.user;
  if (!user) {
    return { actor: null, email: null, status: "unauthenticated" };
  }
  return {
    actor: { id: user.id, kind: "human", name: user.name },
    email: user.email,
    status: "authenticated",
  };
}
