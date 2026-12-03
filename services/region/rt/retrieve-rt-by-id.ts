import prisma from "@/lib/prisma";
import { fail, requiredId, RT_SELECT, RW_BRIEF } from "../_lib";

export async function retrieveRtById(id: string) {
  const rt = await prisma.rt.findUnique({
    where: { id: requiredId(id, "RT_ID_REQUIRED") },
    select: {
      ...RT_SELECT,
      rw: { select: { ...RW_BRIEF, kotaKabupaten: true, provinsi: true } },
      settings: {
        select: { kunci: true, nilai: true, updatedAt: true },
        orderBy: { kunci: "asc" },
      },
      _count: { select: { kartuKeluarga: true, userRoles: true } },
    },
  });
  return rt ?? fail("RT_NOT_FOUND");
}