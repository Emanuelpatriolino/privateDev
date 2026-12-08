"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Cliente Better Auth no navegador (ADR-0010). Sem baseURL: as chamadas
 * ficam na mesma origem do Next e o cookie de sessão é httpOnly — o
 * token nunca toca o JavaScript do cliente.
 */
export const authClient = createAuthClient();
