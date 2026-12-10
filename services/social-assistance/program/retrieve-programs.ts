import prisma from "@/lib/prisma";
import { PROGRAM_SELECT } from "../_lib";

export async function retrievePrograms(options?: {
  onlyActive?: boolean;
  search?: string;
}) {
  const search = options?.search?.trim() || undefined;

  return prisma.programBansos.findMany({
    where: {
      ...(options?.onlyActive ? { isAktif: true } : {}),
      ...(search
        ? {
            OR: [
              { nama: { contains: search, mode: "insensitive" } },
              { penyelenggara: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ isAktif: "desc" }, { nama: "asc" }],
    select: {
      ...PROGRAM_SELECT,
      _count: { select: { penerima: true } },
    },
  });
}