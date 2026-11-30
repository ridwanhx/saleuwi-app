import { cn } from "@/lib/utils";

type FormMessageProps = {
  type: "error" | "success";
  message: string | null;
};

export function FormMessage({ type, message }: FormMessageProps) {
  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "rounded-md p-3 text-sm",
        isError
          ? "bg-destructive/15 text-destructive"
          : "border border-success/30 bg-success/5 text-success",
      )}
    >
      {message}
    </div>
  );
}
