import prisma from "@/lib/prisma";
import { mapDbError, optionalText, requiredId, RT_DB_ERRORS, RT_SELECT, rtNumber } from "../_lib";

export function updateRt(
  id: string,
  payload: { rwId?: string; nomor?: number; nama?: string | null }
) {
  const rtId = requiredId(id, "RT_ID_REQUIRED");
  return mapDbError(
    prisma.rt.update({
      where: { id: rtId },
      data: {
        ...(payload.rwId !== undefined && { rwId: requiredId(payload.rwId, "RW_ID_REQUIRED") }),
        ...(payload.nomor !== undefined && { nomor: rtNumber(payload.nomor) }),
        ...(payload.nama !== undefined && { nama: optionalText(payload.nama, "INVALID_RT_NAME") }),
      },
      select: RT_SELECT,
    }),
    { ...RT_DB_ERRORS, P2025: "RT_NOT_FOUND" }
  );
}