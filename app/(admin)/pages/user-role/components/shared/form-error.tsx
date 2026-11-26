export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;

  return (
    <div role="alert" className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
      {message}
    </div>
  );
}
