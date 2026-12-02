import prisma from "@/lib/prisma";
import { assertNoActiveHead, mapDbError, normalizeNik, normalizeProfile, STATUS_AKTIF, WargaProfile } from "./_lib";
import { encryptNik, hashNik } from "@/lib/nik-crypto";
import { HubunganKeluarga } from "@/app/generated/prisma/enums";

export async function updateWarga(id: string, payload: Partial<WargaProfile> & { nik?: string }) {
  const wargaId = id.trim();
  if (!wargaId) throw new Error("WARGA_ID_REQUIRED");

  const existing = await prisma.warga.findUnique({
    where: { id: wargaId },
    select: { kkId: true, status: true, hubunganKeluarga: true },
  });
  if (!existing) throw new Error("WARGA_NOT_FOUND");
  if (!STATUS_AKTIF.includes(existing.status)) throw new Error("WARGA_NOT_ACTIVE");

  const data = normalizeProfile(payload);

  if (payload.nik !== undefined) {
    const nik = normalizeNik(payload.nik);
    data.nikEnc = encryptNik(nik);
    data.nikHash = hashNik(nik);
  }

  if (
    payload.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA &&
    existing.hubunganKeluarga !== HubunganKeluarga.KEPALA_KELUARGA
  ) {
    await assertNoActiveHead(existing.kkId, wargaId);
  }

  return await mapDbError(() =>
    prisma.warga.update({
      where: { id: wargaId },
      data,
      select: {
        id: true,
        kkId: true,
        namaLengkap: true,
        jenisKelamin: true,
        tanggalLahir: true,
        hubunganKeluarga: true,
        status: true,
      },
    })
  );
}