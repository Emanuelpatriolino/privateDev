import path from "node:path";

import { defineConfig } from "vitest/config";

/**
 * Testes unitários do núcleo (seção 13.4): portas falsas, rápidos, sem
 * Next nem banco. O stub de server-only permite testar os adaptadores
 * fora do React Server Components; integração com Postgres entra no CI.
 */
export default defineConfig({
  test: {
    include: [path.join(__dirname, "tests/**/*.test.ts")],
    environment: "node",
    // Env de teste: o cliente Prisma é preguiçoso — nada conecta de verdade.
    env: {
      DATABASE_URL: "postgresql://vitest:vitest@localhost:5432/vitest",
      BETTER_AUTH_SECRET: "vitest-secret-com-32-bytes-aleatorios!!",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts"),
    },
  },
});
