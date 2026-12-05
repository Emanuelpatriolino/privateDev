import { SquareTerminal } from "lucide-react";
import Link from "next/link";

import { cn } from "@/shared/utils/cn";

export interface AuthCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode | undefined;
  className?: string | undefined;
}

export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: AuthCardProps) {
  return (
    <div
      className={cn(
        "mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-4 py-10",
        className,
      )}
    >
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-on-accent">
          <SquareTerminal className="h-5 w-5" aria-hidden />
        </span>
        <span className="text-base font-semibold tracking-tight">
          PrivateDev
        </span>
      </Link>
      <div className="rounded-xl border border-border bg-surface p-6 shadow-lg">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      {footer ? (
        <p className="mt-5 text-center text-xs text-muted-foreground">
          {footer}
        </p>
      ) : null}
    </div>
  );
}
