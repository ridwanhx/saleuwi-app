import prisma from "@/lib/prisma";
import { fail, requiredId } from "../_lib";

export async function deleteRw(id: string) {
  const rwId = requiredId(id, "RW_ID_REQUIRED");

  const rw = await prisma.rw.findUnique({
    where: { id: rwId },
    select: { _count: { select: { rt: true, userRoles: true } } },
  });
  if (!rw) fail("RW_NOT_FOUND");
  if (rw._count.rt > 0) fail("RW_HAS_RT");
  if (rw._count.userRoles > 0) fail("RW_HAS_ROLE_ASSIGNMENTS");

  return prisma.rw.delete({
    where: { id: rwId },
    select: { id: true, kode: true, nama: true },
  });
}
