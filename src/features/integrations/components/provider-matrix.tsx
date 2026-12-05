"use client";

import { FlaskConical, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { useCompatibilityLab, useProviders } from "@/features/integrations/api/use-integrations";
import { CAPABILITY_STATUS_META } from "@/shared/constants";
import { formatDate } from "@/shared/utils/format";
import type { AiProvider } from "@/shared/types/domain";

const DOOR_LABELS: Record<string, string> = {
  visual: "Visual",
  mcp: "MCP",
  connector: "Conector",
  local: "Agente local",
  copy_paste: "Copiar e colar",
};

const ProvidersTable = ({ providers }: { providers: AiProvider[] }) => (
  <Table>
    <thead>
      <tr>
        <TH>Provedor</TH>
        <TH>Portas disponíveis</TH>
        <TH>Última validação</TH>
      </tr>
    </thead>
    <tbody>
      {providers.map((provider) => (
        <TR key={provider.id}>
          <TD className="text-sm font-medium">{provider.name}</TD>
          <TD>
            <div className="flex flex-wrap gap-1">
              {provider.doors.map((door) => (
                <Badge key={door} variant="outline">
                  {DOOR_LABELS[door] ?? door}
                </Badge>
              ))}
            </div>
          </TD>
          <TD className="text-xs text-muted-foreground">
            {provider.lastValidation
              ? formatDate(provider.lastValidation)
              : "—"}
          </TD>
        </TR>
      ))}
    </tbody>
  </Table>
);

const CapabilitiesTable = ({ providers }: { providers: AiProvider[] }) => {
  const first = providers[0];
  const keys = first?.capabilities.map((capability) => capability.key) ?? [];
  const labels = new Map(
    first?.capabilities.map((capability) => [capability.key, capability.label]) ?? [],
  );

  return (
    <Table>
      <thead>
        <tr>
          <TH>Capacidade</TH>
          {providers.map((provider) => (
            <TH key={provider.id} className="text-center">
              {provider.name.split(" ")[0]}
            </TH>
          ))}
        </tr>
      </thead>
      <tbody>
        {keys.map((key) => (
          <TR key={key}>
            <TD className="text-xs">{labels.get(key) ?? key}</TD>
            {providers.map((provider) => {
              const capability = provider.capabilities.find(
                (item) => item.key === key,
              );
              const meta =
                CAPABILITY_STATUS_META[capability?.status ?? "untested"];
              return (
                <TD key={provider.id} className="text-center">
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </TD>
              );
            })}
          </TR>
        ))}
      </tbody>
    </Table>
  );
};

const LabCard = ({ ranAt, canary, results }: {
  ranAt: string;
  canary: string;
  results: Array<{ provider: string; passed: number; total: number }>;
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <FlaskConical className="h-4 w-4 text-accent" aria-hidden />
        Laboratório de compatibilidade
      </CardTitle>
      <CardDescription>
        Gera uma tarefa-canário e observa os eventos reais para preencher a
        matriz sozinho, já que provedores mudam.
      </CardDescription>
    </CardHeader>
    <div className="px-4 pb-4">
      <div className="rounded-lg border border-border bg-background/50 p-3">
        <p className="text-xs text-muted-foreground">
          Última execução: {formatDate(ranAt)} · tarefa: {canary}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((result) => (
            <div
              key={result.provider}
              className="rounded-md border border-border p-2.5 text-xs"
            >
              <p className="font-medium">{result.provider}</p>
              <p className="mt-1 text-muted-foreground">
                {result.passed}/{result.total} etapas
              </p>
              <Badge
                variant={result.passed === result.total ? "success" : "warning"}
                className="mt-1.5"
              >
                {result.passed === result.total ? "completo" : "parcial"}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="flex items-center justify-between border-t border-border px-4 py-3">
      <p className="text-[11px] text-muted-foreground">
        Sem cookies pessoais, sem contorno de limites, respeitando os termos de
        cada provedor.
      </p>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => toast.info("Spike S1 executa contra IAs reais (Fase 5)")}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
        Repetir verificação
      </Button>
    </div>
  </Card>
);

export function ProviderMatrix() {
  const { data: providers } = useProviders();
  const { data: lab } = useCompatibilityLab();
  const list = providers ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Registro de capacidades por provedor</CardTitle>
          <CardDescription>
            Capacidades são validadas, nunca presumidas. Cada registro guarda a
            data da última validação, a evidência e o link dos termos de uso.
          </CardDescription>
        </CardHeader>
        <div className="px-4 pb-4">
          <ProvidersTable providers={list} />
        </div>
        <div className="px-4 pb-4">
          <CapabilitiesTable providers={list} />
        </div>
      </Card>

      {lab ? (
        <LabCard
          ranAt={lab.ranAt}
          canary={lab.canaryTask}
          results={lab.results}
        />
      ) : null}
    </div>
  );
}
