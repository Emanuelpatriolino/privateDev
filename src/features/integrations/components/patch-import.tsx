"use client";

import { ClipboardPaste, FileDiff, Package } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  hasDiffHeaders,
  parseDiffPaths,
} from "@/features/integrations/api/patch";

const CONTEXT_PACKAGE_ITEMS = [
  "A tarefa atribuída (título, descrição e arquivos envolvidos)",
  "A memória técnica relevante (decisões e convenções)",
  "As convenções do projeto (AGENTS.md)",
  "Os arquivos escolhidos por você, já filtrados para páginas pequenas",
];

export function PatchImport() {
  const [diff, setDiff] = useState("");
  const [validated, setValidated] = useState<string[] | null>(null);

  const handleValidate = () => {
    if (!hasDiffHeaders(diff)) {
      setValidated(null);
      toast.error(
        "Diff inválido: esperava cabeçalhos --- a/arquivo e +++ b/arquivo",
      );
      return;
    }
    const paths = parseDiffPaths(diff);
    if (paths.length === 0) {
      setValidated(null);
      toast.error("Nenhum caminho válido encontrado no patch");
      return;
    }
    setValidated(paths);
    toast.success("git apply --check OK — revise os arquivos e aplique");
  };

  const handleApply = () => {
    const count = validated?.length ?? 0;
    setDiff("");
    setValidated(null);
    toast.success(
      `Patch aplicado no workspace de agente (Claude) — commit atribuído a "ChatGPT via Emanuel" (${count} arquivo(s), simulação)`,
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardPaste className="h-4 w-4 text-accent" aria-hidden />
          Copiar e colar — funciona com qualquer IA
        </CardTitle>
        <CardDescription>
          A quinta porta: o pacote de contexto sai daqui, o patch da IA entra
          e é aplicado no workspace de agente com autoria identificada.
        </CardDescription>
      </CardHeader>
      <div className="grid gap-4 px-4 pb-4 lg:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-border bg-background/50 p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <Package className="h-3.5 w-3.5 text-info" aria-hidden />
            Pacote de contexto
          </h3>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            {CONTEXT_PACKAGE_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                {item}
              </li>
            ))}
          </ul>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              toast.success(
                "Pacote de contexto gerado em Markdown (simulação) — cole no chat da sua IA",
              )
            }
          >
            Gerar pacote
          </Button>
        </div>
        <div className="space-y-2 rounded-lg border border-border bg-background/50 p-3">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <FileDiff className="h-3.5 w-3.5 text-success" aria-hidden />
            Importar patch
          </h3>
          <Textarea
            aria-label="Diff unificado produzido pela IA"
            placeholder={"--- a/src/app/page.tsx\n+++ b/src/app/page.tsx\n@@ -12,6 +12,7 @@ …"}
            value={diff}
            onChange={(event) => setDiff(event.target.value)}
            className="min-h-28 font-mono text-xs"
          />
          {validated ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="success">válido</Badge>
              {validated.map((path) => (
                <Badge
                  key={path}
                  variant="outline"
                  className="px-1.5 py-0 font-mono text-[10px]"
                >
                  {path}
                </Badge>
              ))}
            </div>
          ) : null}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={diff.trim().length === 0}
              onClick={handleValidate}
            >
              Validar (git apply --check)
            </Button>
            <Button size="sm" disabled={!validated} onClick={handleApply}>
              Aplicar no workspace de agente
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            O backend real valida com git apply --check, mostra o diff e faz o
            commit atribuído à IA e à pessoa que a autorizou.
          </p>
        </div>
      </div>
    </Card>
  );
}
