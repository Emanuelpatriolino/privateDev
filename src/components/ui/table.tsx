import { cn } from "@/shared/utils/cn";

export function Table({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border">
      <table
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

const TH = ({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={cn(
      "border-b border-border bg-muted/60 px-3 py-2.5 text-left text-xs font-medium text-muted-foreground",
      className,
    )}
    {...props}
  />
);

const TD = ({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td
    className={cn("border-b border-border px-3 py-2.5 align-middle", className)}
    {...props}
  />
);

const TR = ({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    className={cn("transition-colors hover:bg-surface-2/60", className)}
    {...props}
  />
);

export { TH, TD, TR };
