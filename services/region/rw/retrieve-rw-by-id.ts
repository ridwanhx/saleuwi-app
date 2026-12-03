import prisma from "@/lib/prisma";
import { fail, requiredId, RW_SELECT } from "../_lib";

export async function retrieveRwById(id: string) {
  const rw = await prisma.rw.findUnique({
    where: { id: requiredId(id, "RW_ID_REQUIRED") },
    select: {
      ...RW_SELECT,
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
          createdAt: true,
          _count: { select: { kartuKeluarga: true, userRoles: true } },
        },
        orderBy: { nomor: "asc" },
      },
    },
  });
  return rw ?? fail("RW_NOT_FOUND");
}
