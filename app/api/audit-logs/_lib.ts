
export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseOptionalUuid(value: string | null, errorCode: string) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (!UUID_REGEX.test(trimmed)) throw new Error(errorCode);
  return trimmed;
}

export function parseOptionalDate(value: string | null, errorCode: string) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) throw new Error(errorCode);
  return date;
}