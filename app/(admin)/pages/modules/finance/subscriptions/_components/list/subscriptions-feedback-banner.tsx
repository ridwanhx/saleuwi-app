import { cn } from "@/lib/utils";
import { AlertTriangle, Check, X } from "lucide-react";
import type { FeedbackBanner } from "../../_types/subscriptions";

type SubscriptionsFeedbackBannerProps = {
  banner: FeedbackBanner | null;
  onDismiss: () => void;
};

export function SubscriptionsFeedbackBanner({ banner, onDismiss }: SubscriptionsFeedbackBannerProps) {
  if (!banner) return null;

  const isSuccess = banner.type === "success";
  const Icon = isSuccess ? Check : AlertTriangle;

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={cn(
        "mt-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in",
        isSuccess
          ? "border-success/30 bg-success/5 text-success"
          : "border-destructive/30 bg-destructive/5 text-destructive",
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {banner.text}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="text-muted-foreground hover:text-foreground"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
