"use client";

import { EMANUEL } from "@/mocks/actors";
import type { Actor, Role } from "@/shared/types/core";

export interface MockSession {
  actor: Actor;
  role: Role;
  email: string;
}

/** Sessão simulada (autenticação real chega com Better Auth na Fase 1). */
export function useSession(): MockSession {
  return {
    actor: EMANUEL,
    role: "owner",
    email: "emanuel@devcoletiva.dev",
  };
}
