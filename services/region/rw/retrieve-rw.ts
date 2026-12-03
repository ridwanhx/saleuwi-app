import prisma from "@/lib/prisma";
import { RW_SELECT } from "../_lib";

export function retrieveRws() {
  return prisma.rw.findMany({
    select: { ...RW_SELECT, _count: { select: { rt: true, userRoles: true } } },
    orderBy: [{ kode: "asc" }, { nama: "asc" }],
  });
}
