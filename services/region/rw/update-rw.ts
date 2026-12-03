import prisma from "@/lib/prisma";
import { mapDbError, parseRw, requiredId, RW_SELECT, RwInput } from "../_lib";

export function updateRw(id: string, payload: Partial<RwInput>) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");
  return mapDbError(
    prisma.rw.update({
      where: { id: rwId },
      data: parseRw(payload),
      select: RW_SELECT,
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS", P2025: "RW_NOT_FOUND" }
  );
}