import prisma from "@/lib/prisma";
import { RW_SELECT } from "../_lib";
import { Prisma } from "@/app/generated/prisma/client";

type RegionScope = { rwIds: string[]; rtIds: string[] };

export async function retrieveRws(options?: { scope?: RegionScope }) {
  const scope = options?.scope;
  const scopeOr: Prisma.RwWhereInput[] = [];

  if (scope) {
    if (scope.rwIds.length > 0) {
      scopeOr.push({ id: { in: scope.rwIds } });
    }
    if (scope.rtIds.length > 0) {
      // Ketua RT / Sekretaris bisa melihat RW induk dari RT penugasannya
      scopeOr.push({ rt: { some: { id: { in: scope.rtIds } } } });
    }
  }

  const where: Prisma.RwWhereInput = scope
    ? scopeOr.length > 0
      ? { OR: scopeOr }
      : { id: "__none__" }
    : {};
  
  return prisma.rw.findMany({
    where,
    select: { ...RW_SELECT, _count: { select: { rt: true, userRoles: true } } },
    orderBy: [{ kode: "asc" }, { nama: "asc" }],
  });
}
