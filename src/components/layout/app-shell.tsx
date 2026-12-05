"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useState } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { cn } from "@/shared/utils/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-svh">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-border lg:block">
        <AppSidebar />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay lg:hidden" />
          <DialogPrimitive.Content
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-64 border-r border-border focus-visible:outline-none lg:hidden",
            )}
            aria-describedby={undefined}
          >
            <DialogPrimitive.Title className="sr-only">
              Menu de navegação
            </DialogPrimitive.Title>
            <AppSidebar onNavigate={() => setMenuOpen(false)} />
            <DialogPrimitive.Close
              className="absolute right-3 top-4 rounded-md p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              aria-label="Fechar menu"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
