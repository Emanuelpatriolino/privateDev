"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useProjectAudit } from "@/features/activity/api/use-activity";
import { useMembers } from "@/features/team/api/use-team";
import { formatDate } from "@/shared/utils/format";
import { actorLabel } from "@/mocks/actors";

export function ActivityView({ projectId }: { projectId: string }) {
  const { data: events, isLoading, isError } = useProjectAudit(projectId);
  const { data: members } = useMembers();
  const [term, setTerm] = useState("");

  const filtered = useMemo(() => {
    return (events ?? []).filter((event) => {
      if (!term.trim()) return true;
      const haystack = `${actorLabel(event.actor)} ${event.target} ${event.action}`.toLowerCase();
      return haystack.includes(term.trim().toLowerCase());
    });
  }, [events, term]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Atividade (auditoria)"
        description="Somente inclusão: cada ação registra quando, quem (com delegação completa), o quê e o alvo, com request id."
      />

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Filtrar por ator, ação ou alvo..."
          className="pl-8"
          aria-label="Filtrar atividade"
        />
      </div>

      {isLoading ? <ListSkeleton rows={4} /> : null}

      {isError ? (
        <EmptyState
          icon={Search}
          title="Não foi possível carregar"
          description="Erro ao buscar a auditoria do projeto. Verifique a sessão e tente novamente."
        />
      ) : null}

      {!isLoading && !isError ? <ActivityFeed events={filtered} /> : null}

      <Card>
        <CardHeader>
          <CardTitle>Atores do projeto</CardTitle>
          <CardDescription>
            Humanos e IAs têm o mesmo tratamento na auditoria: identidade,
            provedor e quem delegou.
          </CardDescription>
        </CardHeader>
        <div className="px-4 pb-4">
          <Table>
            <thead>
              <tr>
                <TH>Ator</TH>
                <TH>Papel</TH>
                <TH>Entrou em</TH>
              </tr>
            </thead>
            <tbody>
              {(members ?? []).map((member) => (
                <TR key={member.id}>
                  <TD className="text-xs">{actorLabel(member.actor)}</TD>
                  <TD className="text-xs text-muted-foreground">
                    {member.role}
                  </TD>
                  <TD className="text-xs text-muted-foreground">
                    {formatDate(member.joinedAt)}
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
