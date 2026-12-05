import { Bot, User, Workflow } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Actor } from "@/shared/types/core";
import { cn } from "@/shared/utils/cn";

export interface ActorChipProps {
  actor: Actor;
  size?: "sm" | "md" | undefined;
  showDelegator?: boolean | undefined;
  className?: string | undefined;
}

const KIND_ICONS = { human: User, ai: Bot, system: Workflow } as const;

/** O ator (humano ou IA) sempre aparece do mesmo jeito na interface. */
export function ActorChip({
  actor,
  size = "md",
  showDelegator = false,
  className,
}: ActorChipProps) {
  const Icon = KIND_ICONS[actor.kind];
  const isAi = actor.kind === "ai";
  const hasProvider = isAi && Boolean(actor.provider);
  const showsDelegator = isAi && Boolean(showDelegator && actor.delegatedBy);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm",
        size === "sm" && "text-xs",
        className,
      )}
    >
      {isAi ? (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-info/30 bg-info/15 text-info">
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </span>
      ) : (
        <Avatar
          name={actor.name}
          kind={actor.kind}
          className={size === "sm" ? "h-6 w-6" : "h-8 w-8"}
        />
      )}
      <span className="font-medium text-foreground">{actor.name}</span>
      {hasProvider ? (
        <Badge variant="info" className="px-1.5 py-0 text-[10px]">
          {actor.provider}
        </Badge>
      ) : null}
      {showsDelegator ? (
        <span className="text-xs text-muted-foreground">
          delegado por {actor.delegatedBy}
        </span>
      ) : null}
    </span>
  );
}
