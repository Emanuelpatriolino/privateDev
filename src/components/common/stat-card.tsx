import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/shared/utils/cn";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string | undefined;
  tone?: "neutral" | "accent" | "warning" | "success" | undefined;
}

const TONES = {
  neutral: "text-muted-foreground bg-muted",
  accent: "text-accent bg-accent-soft",
  warning: "text-warning bg-warning/15",
  success: "text-success bg-success/15",
} as const;

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "neutral",
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 pt-4">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            TONES[tone],
          )}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-semibold leading-6">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          {hint ? (
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
