import prisma from "@/lib/prisma";
import { requiredId, RT_SELECT, RW_BRIEF } from "../_lib";
import { Prisma } from "@/app/generated/prisma/client";

type RegionScope = { rwIds: string[]; rtIds: string[] };

export async function retrieveRts(
  filters?: { rwId?: string; scope?: RegionScope }
) {
  const rwId = filters?.rwId !== undefined ? requiredId(filters.rwId, "INVALID_RW_ID") : undefined;

  const scope = filters?.scope;
  const scopeOr: Prisma.RtWhereInput[] = [];

  if (scope) {
    if (scope.rwIds.length > 0) scopeOr.push({ rwId: { in: scope.rwIds } });
    if (scope.rtIds.length > 0) scopeOr.push({ id: { in: scope.rtIds } });
  }

  const scopeWhere: Prisma.RtWhereInput = scope
    ? scopeOr.length > 0
      ? { OR: scopeOr }
      : { id: "__none__" }
    : {};

  return prisma.rt.findMany({
    where: {
      AND: [scopeWhere, rwId ? { rwId } : {}]
    },
    select: {
      ...RT_SELECT,
      rw: { select: RW_BRIEF },
      _count: { select: { kartuKeluarga: true, userRoles: true, settings: true } },
    },
    orderBy: [{ rw: { kode: "asc" } }, { nomor: "asc" }],
  });
}