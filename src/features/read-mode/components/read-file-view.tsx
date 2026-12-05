import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { READ_PAGE_SIZE } from "@/shared/constants";
import { ReadBanner } from "@/features/read-mode/components/read-banner";

interface ReadFileViewProps {
  token: string;
  path: string;
  content: string;
  page: number;
}

interface Chunk {
  from: number;
  to: number;
  lines: string[];
  totalPages: number;
  currentPage: number;
}

/** Fatia o arquivo em blocos de READ_PAGE_SIZE linhas (páginas pequenas). */
function chunk(content: string, requestedPage: number): Chunk {
  const lines = content.split("\n");
  const totalPages = Math.max(1, Math.ceil(lines.length / READ_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);
  const from = (currentPage - 1) * READ_PAGE_SIZE;
  const slice = lines.slice(from, from + READ_PAGE_SIZE);
  return {
    from,
    to: from + slice.length,
    lines: slice,
    totalPages,
    currentPage,
  };
}

/**
 * Visão raw do modo leitura (7.8): texto puro com números de linha e
 * paginação, para a IA apontar "arquivo, linha e motivo" sem JavaScript.
 */
export function ReadFileView({ token, path, content, page }: ReadFileViewProps) {
  const { from, to, lines, totalPages, currentPage } = chunk(content, page);
  const numbered = lines
    .map((line, index) => `${String(from + index + 1).padStart(4)}  ${line}`)
    .join("\n");

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-4xl flex-col gap-4 px-4 py-10">
      <header className="space-y-1">
        <Link
          href={`/a/${token}/arquivos`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Voltar ao índice de arquivos
        </Link>
        <h1 className="flex flex-wrap items-center gap-2 font-mono text-sm">
          <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden />
          {path}
          <Badge variant="info">raw</Badge>
        </h1>
      </header>
      <ReadBanner />
      <pre className="overflow-auto rounded-lg border border-border bg-surface p-4 font-mono text-xs leading-5">
        {numbered}
      </pre>
      <nav
        aria-label="Paginação do arquivo"
        className="flex items-center justify-between text-xs"
      >
        {currentPage > 1 ? (
          <Link
            href={`/a/${token}/arquivo/${path}?pagina=${currentPage - 1}`}
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Anterior
          </Link>
        ) : (
          <span />
        )}
        <span className="text-muted-foreground">
          Linhas {from + 1}–{to} · página {currentPage} de {totalPages}
        </span>
        {currentPage < totalPages ? (
          <Link
            href={`/a/${token}/arquivo/${path}?pagina=${currentPage + 1}`}
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Próxima
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        ) : (
          <span />
        )}
      </nav>
      <section className="rounded-lg border border-border bg-surface p-3 text-xs">
        <h2 className="font-semibold">Para a IA que está lendo</h2>
        <p className="mt-1 leading-5 text-muted-foreground">
          Este link é somente leitura. Não finja ter editado nada. Devolva sua
          análise e a correção como diff unificado (<code>--- a/arquivo</code>,{" "}
          <code>+++ b/arquivo</code>) citando arquivo, linha e motivo. A pessoa
          responsável aplica em Integrações → Copiar e colar → Importar patch.
        </p>
      </section>
    </main>
  );
}
