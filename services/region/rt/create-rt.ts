import prisma from "@/lib/prisma";
import { mapDbError, optionalText, requiredId, RT_DB_ERRORS, RT_SELECT, rtNumber } from "../_lib";

export function createRt(payload: { rwId: string; nomor: number; nama?: string | null }) {
  return mapDbError(
    prisma.rt.create({
      data: {
        rwId: requiredId(payload.rwId, "RW_ID_REQUIRED"),
        nomor: rtNumber(payload.nomor),
        nama: optionalText(payload.nama, "INVALID_RT_NAME"),
      },
      select: RT_SELECT,
    }),
    RT_DB_ERRORS
  );
}