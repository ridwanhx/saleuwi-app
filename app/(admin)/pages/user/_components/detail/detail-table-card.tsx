import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export const DETAIL_ROW_CLASS = "border-b border-border last:border-0 hover:bg-muted/50";

type DetailTableCardProps = {
  title: string;
  columns: string[];
  /** Kelas min-width Tailwind, mis. "min-w-135". */
  minWidth: string;
  children: ReactNode;
};

export function DetailTableCard({ title, columns, minWidth, children }: DetailTableCardProps) {
  return (
    <Card className="min-w-0">
      <CardHeader className="px-4 py-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="w-full overflow-x-auto">
          <table className={cn("data-table w-full text-xs sm:text-sm", minWidth)}>
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {columns.map((column) => (
                  <th key={column} className="px-4 py-3 text-left font-medium text-muted-foreground">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
