import prisma from "@/lib/prisma";

// Data referensi statis untuk dropdown form warga.
export async function retrieveReferences() {
  const [agama, pendidikan, pekerjaan] = await Promise.all([
    prisma.refAgama.findMany({ select: { id: true, nama: true }, orderBy: { id: "asc" } }),
    prisma.refPendidikan.findMany({ select: { id: true, nama: true }, orderBy: { urutan: "asc" } }),
    prisma.refPekerjaan.findMany({ select: { id: true, nama: true }, orderBy: { nama: "asc" } }),
  ]);

  return { agama, pendidikan, pekerjaan };
}
