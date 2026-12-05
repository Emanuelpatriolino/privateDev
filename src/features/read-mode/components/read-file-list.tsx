import { File as FileIcon, FolderOpen, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ReadBanner } from "@/features/read-mode/components/read-banner";

interface ReadFileListProps {
  token: string;
  paths: string[];
}

/**
 * Índice de arquivos do modo leitura (7.8): lista plana de links comuns,
 * renderizada no servidor, para a IA percorrer o projeto sozinha.
 */
export function ReadFileList({ token, paths }: ReadFileListProps) {
  if (paths.length === 0) {
    return (
      <AuthCard
        title="Nenhum arquivo encontrado"
        description="O workspace vinculado a este link não tem arquivos disponíveis para leitura."
        footer={
          <span className="flex items-start gap-2">
            <ShieldAlert
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
              aria-hidden
            />
            Se o problema persistir, peça ao dono do workspace um novo link.
          </span>
        }
      >
        <p className="text-sm text-muted-foreground">
          A leitura continua somente leitura: nada do projeto é alterado por
          este link.
        </p>
      </AuthCard>
    );
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col justify-center gap-4 px-4 py-10">
      <header className="space-y-1">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <FolderOpen className="h-3.5 w-3.5 text-accent" aria-hidden />
          YouLinkUp · workspace de agente (Claude, delegado por Ana)
        </p>
        <h1 className="text-lg font-semibold tracking-tight">
          Arquivos do projeto
        </h1>
      </header>
      <ReadBanner />
      <nav aria-label="Arquivos do projeto">
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {paths.map((path) => (
            <li key={path}>
              <Link
                href={`/a/${token}/arquivo/${path}`}
                className="flex items-center gap-2 px-3 py-2 font-mono text-xs text-accent hover:bg-surface-2"
              >
                <FileIcon
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                  aria-hidden
                />
                {path}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="text-[11px] text-muted-foreground">
        Encontrou um problema? Indique o arquivo e a linha e devolva um diff
        unificado — a pessoa responsável aplica pela importação de patch.
      </p>
    </main>
  );
}
