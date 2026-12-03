import prisma from "@/lib/prisma";
import { mapDbError, parseRw, RW_SELECT, RwInput } from "../_lib";

export function createRw(payload: RwInput) {
  return mapDbError(
    prisma.rw.create({
      data: parseRw(payload) as RwInput,
      select: RW_SELECT,
    }),
    { P2002: "RW_CODE_ALREADY_EXISTS" },
  );
}
