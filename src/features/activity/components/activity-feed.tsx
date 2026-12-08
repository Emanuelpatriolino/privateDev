import { Bot, Building2, FolderPlus, GitBranch, GitCommitHorizontal, GitPullRequestArrow, KeyRound, MailX, MessageSquarePlus, FilePlus2, FileMinus2, Save, SquareTerminal, ShieldCheck, ShieldX, UserCog, UserMinus, UserPlus, ListChecks } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ActorChip } from "@/components/common/actor-chip";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import type { AuditEvent } from "@/shared/types/domain";
import { formatRelative } from "@/shared/utils/format";

export const AUDIT_ACTION_META: Record<string, { label: string; icon: LucideIcon }> = {
  "file.saved": { label: "salvou", icon: Save },
  "file.created": { label: "criou", icon: FilePlus2 },
  "file.deleted": { label: "excluiu", icon: FileMinus2 },
  "command.run": { label: "executou", icon: SquareTerminal },
  "git.commit": { label: "commit", icon: GitCommitHorizontal },
  "git.push": { label: "push para o GitHub", icon: GitBranch },
  "git.push_requested": { label: "solicitou push", icon: GitBranch },
  "git.merge": { label: "merge", icon: GitPullRequestArrow },
  "task.updated": { label: "atualizou tarefa", icon: ListChecks },
  "link.created": { label: "criou link de acesso", icon: KeyRound },
  "link.revoked": { label: "revogou link", icon: KeyRound },
  "approval.granted": { label: "aprovou operação", icon: ShieldCheck },
  "approval.denied": { label: "negou operação", icon: ShieldX },
  "member.invited": { label: "convidou", icon: UserPlus },
  "member.role_changed": { label: "trocou o papel de", icon: UserCog },
  "member.removed": { label: "removeu", icon: UserMinus },
  "organization.created": { label: "fundou a organização", icon: Building2 },
  "project.created": { label: "criou o projeto", icon: FolderPlus },
  "invitation.revoked": { label: "revogou o convite de", icon: MailX },
  "memory.added": { label: "registrou na memória", icon: MessageSquarePlus },
  "workspace.created": { label: "criou workspace", icon: GitBranch },
};

export function ActivityFeed({
  events,
}: {
  events: AuditEvent[];
  empty?: boolean | undefined;
}) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={Bot}
        title="Nenhuma atividade ainda"
        description="Salvamentos, comandos, commits, push e revisões aparecem aqui com o ator completo."
      />
    );
  }

  return (
    <ol className="space-y-1">
      {events.map((event) => {
        const meta = AUDIT_ACTION_META[event.action] ?? {
          label: event.action,
          icon: Bot,
        };
        return (
          <li key={event.id}>
            <Card className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <meta.icon className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ActorChip actor={event.actor} size="sm" showDelegator />
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {meta.label} ·{" "}
                    <span className="font-mono text-foreground">
                      {event.target}
                    </span>
                  </p>
                </div>
              </div>
              <time className="shrink-0 text-[11px] text-muted-foreground sm:text-right">
                {formatRelative(event.createdAt)}
              </time>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
