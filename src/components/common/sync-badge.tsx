import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, GitCompareArrows, OctagonX } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SYNC_STATE_META } from "@/shared/constants";
import type { SyncState } from "@/shared/types/core";

const STATE_ICONS = {
  synced: CheckCircle2,
  ahead: ArrowUpFromLine,
  behind: ArrowDownToLine,
  divergent: GitCompareArrows,
  conflict: OctagonX,
} as const;

export interface SyncBadgeProps {
  state: SyncState;
  className?: string | undefined;
}

export function SyncBadge({ state, className }: SyncBadgeProps) {
  const meta = SYNC_STATE_META[state];
  const Icon = STATE_ICONS[state];
  return (
    <Badge variant={meta.variant} className={className}>
      <Icon className="h-3 w-3" aria-hidden />
      {meta.label}
    </Badge>
  );
}
