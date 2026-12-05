"use client";

import { GitCommitHorizontal, GitBranch, ExternalLink, MonitorCheck, Globe } from "lucide-react";

import { ActorChip } from "@/components/common/actor-chip";
import { SyncBadge } from "@/components/common/sync-badge";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { useBranches, useCommits } from "@/features/git/api/use-git";
import { formatDate } from "@/shared/utils/format";

const SyncTable = () => {
  const { data: branches } = useBranches();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado de sincronização por workspace</CardTitle>
        <CardDescription>
          Sincronizado · À frente · Atrás · Divergente · Conflito — obtido por
          fetch e rev-list.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <thead>
            <tr>
              <TH>Branch</TH>
              <TH>Workspace</TH>
              <TH>Estado</TH>
              <TH>À frente</TH>
              <TH>Atrás</TH>
              <TH aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {(branches ?? []).map((branch) => (
              <TR key={branch.name}>
                <TD className="font-mono text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <GitBranch className="h-3 w-3 text-muted-foreground" aria-hidden />
                    {branch.name}
                    {branch.protectedBranch ? (
                      <Badge variant="danger">protegida</Badge>
                    ) : null}
                  </span>
                </TD>
                <TD className="text-xs text-muted-foreground">
                  {branch.workspaceId}
                </TD>
                <TD>
                  <SyncBadge state={branch.syncState} />
                </TD>
                <TD className="font-mono text-xs">{branch.ahead}</TD>
                <TD className="font-mono text-xs">{branch.behind}</TD>
                <TD className="text-xs text-muted-foreground">
                  {branch.syncState === "synced"
                    ? "—"
                    : "pull (ff-only) · rebase · push · PR"}
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </CardContent>
    </Card>
  );
};

const SideCards = () => (
  <div className="grid gap-6 lg:grid-cols-3">
    <Card>
      <CardHeader>
        <CardTitle>Remoto oficial</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-muted-foreground">
        <p className="font-mono text-foreground">
          origin https://github.com/devcoletiva/youlinkup.git
        </p>
        <p>
          Push via broker de credenciais (GitHub App, token de 1 h). Branch
          protegida: negada para todos.
        </p>
        <a
          href="https://github.com/devcoletiva/youlinkup"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-accent hover:underline"
        >
          <ExternalLink className="h-3 w-3" aria-hidden />
          Abrir no GitHub
        </a>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>CI — GitHub Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <p className="flex items-center justify-between">
          <span className="text-muted-foreground">PR #42</span>
          <Badge variant="danger">testes falhando</Badge>
        </p>
        <p className="flex items-center justify-between">
          <span className="text-muted-foreground">PR #41</span>
          <Badge variant="success">verde</Badge>
        </p>
        <p className="flex items-center justify-between">
          <span className="text-muted-foreground">main</span>
          <Badge variant="success">verde</Badge>
        </p>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Deploy — Vercel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <p className="flex items-center justify-between">
          <span className="text-muted-foreground">production</span>
          <span className="inline-flex items-center gap-1">
            <Globe className="h-3 w-3" aria-hidden />
            <Badge variant="success">deployed</Badge>
          </span>
        </p>
        <p className="flex items-center justify-between">
          <span className="text-muted-foreground">preview (PR #41)</span>
          <span className="inline-flex items-center gap-1">
            <MonitorCheck className="h-3 w-3" aria-hidden />
            <Badge variant="success">deployed</Badge>
          </span>
        </p>
        <p className="text-[11px] text-muted-foreground">
          A PrivateDev não executa deploy — só observa o status.
        </p>
      </CardContent>
    </Card>
  </div>
);

const CommitList = () => {
  const { data: commits } = useCommits();

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">Commits recentes</h2>
      <ol className="space-y-2">
        {(commits ?? []).map((commit) => (
          <li
            key={commit.sha}
            className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <GitCommitHorizontal className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm">
                  <span className="font-mono text-xs text-muted-foreground">
                    {commit.sha}
                  </span>{" "}
                  {commit.message}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <ActorChip actor={commit.author} size="sm" showDelegator />
                  <span className="font-mono">{commit.branch}</span>
                  <span>{commit.filesChanged} arquivos</span>
                </div>
              </div>
            </div>
            <time className="shrink-0 text-[11px] text-muted-foreground">
              {formatDate(commit.createdAt)}
            </time>
          </li>
        ))}
      </ol>
    </div>
  );
};

export function GitView() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Git e sincronização"
        description="O GitHub é o repositório oficial. A PrivateDev mostra o estado de cada workspace e observa CI/CD como leitura."
      />
      <SyncTable />
      <SideCards />
      <CommitList />
    </div>
  );
}
