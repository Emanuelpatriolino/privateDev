"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/shared/utils/cn";

import { initials } from "@/shared/utils/format";

export interface AvatarProps {
  name: string;
  className?: string;
  kind?: "human" | "ai" | "system" | undefined;
}

const KIND_STYLES: Record<NonNullable<AvatarProps["kind"]>, string> = {
  human: "bg-accent-soft text-accent border-accent/30",
  ai: "bg-info/15 text-info border-info/30",
  system: "bg-muted text-muted-foreground border-border",
};

export function Avatar({ name, className, kind = "human" }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full border",
        KIND_STYLES[kind],
        className,
      )}
    >
      <AvatarPrimitive.Fallback className="flex h-full w-full items-center justify-center text-[11px] font-semibold">
        {initials(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
