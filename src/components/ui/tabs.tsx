"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/shared/utils/cn";

const triggerClasses =
  "inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 data-[state=active]:bg-surface-2 data-[state=active]:text-foreground disabled:pointer-events-none disabled:opacity-50";

export const Tabs = {
  Root: TabsPrimitive.Root,
  List: ({
    className,
    ...props
  }: React.ComponentProps<typeof TabsPrimitive.List>) => (
    <TabsPrimitive.List
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1",
        className,
      )}
      {...props}
    />
  ),
  Trigger: ({
    className,
    ...props
  }: React.ComponentProps<typeof TabsPrimitive.Trigger>) => (
    <TabsPrimitive.Trigger className={cn(triggerClasses, className)} {...props} />
  ),
  Content: ({
    className,
    ...props
  }: React.ComponentProps<typeof TabsPrimitive.Content>) => (
    <TabsPrimitive.Content
      className={cn("mt-3 focus-visible:outline-none", className)}
      {...props}
    />
  ),
};
