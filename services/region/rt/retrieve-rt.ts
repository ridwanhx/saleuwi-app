import prisma from "@/lib/prisma";
import { requiredId, RT_SELECT, RW_BRIEF } from "../_lib";

export function retrieveRts(filters?: { rwId?: string }) {
  const rwId = filters?.rwId?.trim()
    ? requiredId(filters.rwId, "INVALID_RW_ID")
    : undefined;

  return prisma.rt.findMany({
    where: { rwId },
    select: {
      ...RT_SELECT,
      rw: { select: RW_BRIEF },
      _count: { select: { kartuKeluarga: true, userRoles: true, settings: true } },
    },
    orderBy: [{ rw: { kode: "asc" } }, { nomor: "asc" }],
  });
}