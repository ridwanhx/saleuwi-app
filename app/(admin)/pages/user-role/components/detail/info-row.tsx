interface InfoRowProps {
  label: string;
  value: string | number | null | undefined;
}

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-2.5 text-sm last:border-b-0">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right font-medium text-neutral-900">
        {value !== null && value !== undefined && String(value).trim() !== ""
          ? value
          : "-"}
      </span>
    </div>
  );
}