"use client";

import { FolderKanban, LayoutDashboard, Settings, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { DEVCOLETIVA } from "@/mocks/organizations";
import { cn } from "@/shared/utils/cn";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projetos", icon: FolderKanban },
  { href: "/settings", label: "Configurações", icon: Settings },
] as const;

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex items-center gap-2.5 px-4 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-on-accent">
          <SquareTerminal className="h-4.5 w-4.5" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-tight">PrivateDev</p>
          <p className="text-[10px] text-muted-foreground">{DEVCOLETIVA.name}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              {...(onNavigate ? { onClick: onNavigate } : {})}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent-soft font-medium text-accent"
                  : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-4 py-3">
        <p className="text-[10px] leading-4 text-muted-foreground">
          Manual primeiro. IA opcional, sempre nas suas contas.
        </p>
      </div>
    </div>
  );
}
