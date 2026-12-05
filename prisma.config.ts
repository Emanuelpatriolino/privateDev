// Configuração do Prisma 7 (ADR-0007). A URL de conexão sai do schema e
// vive aqui (CLI/migrations). Em produção, DATABASE_URL vem do ambiente;
// nunca de arquivo versionado.
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
