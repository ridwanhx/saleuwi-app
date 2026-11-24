import type { ReactNode } from "react";

interface DetailTableCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function DetailTableCard({
  title,
  description,
  children,
}: DetailTableCardProps) {
  return (
    <div className="rounded-lg border bg-white">
      <div className="border-b px-4 py-3">
        <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}