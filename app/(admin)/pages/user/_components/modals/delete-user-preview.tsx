import type { User } from "../../_types/user";

export function DeleteUserPreview({ targets }: { targets: User[] }) {
  if (targets.length === 0) return null;

  if (targets.length === 1) {
    const user = targets[0];
    const rows = [
      ["Email", user.email],
      ["NIK", user.nik],
      ["No. HP", user.noHp],
    ] as const;

    return (
      <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
        {rows.map(
          ([label, value]) =>
            value && (
              <div key={label}>
                <span className="text-muted-foreground">{label}: </span>
                <span className="font-medium">{value}</span>
              </div>
            ),
        )}
        <div className="pt-1 text-xs text-muted-foreground">ID: {user.id}</div>
      </div>
    );
  }

  return (
    <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-md border bg-muted/40 p-3 text-sm">
      {targets.map((user) => (
        <div
          key={user.id}
          className="flex items-center justify-between gap-2 border-b pb-1.5 last:border-b-0 last:pb-0"
        >
          <span className="truncate font-medium">
            {user.email || user.nik || user.noHp || user.id}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">{user.status}</span>
        </div>
      ))}
    </div>
  );
}
