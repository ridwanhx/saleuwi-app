"use client";

interface UserRoleFeedbackBannerProps {
  feedback: string | null;
  error: string | null;
  onDismiss?: () => void;
}

export function UserRoleFeedbackBanner({
  feedback,
  error,
  onDismiss,
}: UserRoleFeedbackBannerProps) {
  if (!feedback && !error) return null;

  const isError = Boolean(error);
  const message = error ?? feedback;

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-medium underline opacity-80 hover:opacity-100"
        >
          Tutup
        </button>
      )}
    </div>
  );
}