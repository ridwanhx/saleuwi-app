import type { ArahTransaksi } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { assertRtExists, normalizeRequiredText, normalizeUuid } from "../_lib";

function toCategoryCode(nama: string): string {
  const cleaned = nama
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "KATEGORI").slice(0, 30);
}

export async function createTransactionCategory(payload: {
  rtId: string;
  nama: string;
  arah: ArahTransaksi;
}) {
  const rtId = normalizeUuid(payload.rtId, "RT_ID_REQUIRED");
  const nama = normalizeRequiredText(payload.nama, 100, "INVALID_CATEGORY_NAME");

  await assertRtExists(rtId);

  // Jika nama sudah ada (global maupun di RT ini) pada arah yang sama, kembalikan yang sudah ada
  const existingByName = await prisma.kategoriTransaksi.findFirst({
    where: {
      arah: payload.arah,
      OR: [{ rtId: null }, { rtId }],
      nama: { equals: nama, mode: "insensitive" },
    },
    select: { id: true, rtId: true, kode: true, nama: true, arah: true },
  });
  if (existingByName) return existingByName;

  const baseKode = toCategoryCode(nama);
  let kode = baseKode;
  let suffix = 2;

  while (
    await prisma.kategoriTransaksi.findUnique({
      where: { rtId_kode: { rtId, kode } },
      select: { id: true },
    })
  ) {
    const tail = `_${suffix++}`;
    kode = `${baseKode.slice(0, 30 - tail.length)}${tail}`;
  }

  return prisma.kategoriTransaksi.create({
    data: { rtId, kode, nama, arah: payload.arah },
    select: { id: true, rtId: true, kode: true, nama: true, arah: true },
  });
}