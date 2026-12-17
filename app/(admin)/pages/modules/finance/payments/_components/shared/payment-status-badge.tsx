import { Badge } from "@/components/ui/badge";
import { STATUS_BADGE } from "../../_constants/payment";
import type { PaymentStatus } from "../../_types/payment";

export function PaymentStatusBadge({ status }: { status: string }) {
  const config = STATUS_BADGE[status.toUpperCase() as PaymentStatus] ?? {
    label: status,
    variant: "info" as const,
  };

  return (
    <Badge variant={config.variant} className={"className" in config ? config.className : undefined}>
      {config.label}
    </Badge>
  );
}
