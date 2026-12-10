import prisma from "@/lib/prisma";
import { formatRecipient, normalizeUuid, RECIPIENT_SELECT } from "../_lib";

export async function retrieveRecipientById(
  id: string,
  options?: { maskNoKk?: boolean }
) {
  const recipientId = normalizeUuid(id, "INVALID_RECIPIENT_ID");
  const row = await prisma.penerimaBansos.findUnique({
    where: { id: recipientId },
    select: RECIPIENT_SELECT,
  });
  if (!row) throw new Error("RECIPIENT_NOT_FOUND");

  return formatRecipient(row, options?.maskNoKk ?? true);
}