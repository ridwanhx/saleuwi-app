import type { AuditContext } from "@/lib/audit-context";
import { HubunganKeluarga, StatusWarga } from "@/app/generated/prisma/enums";
import { normalizeDate } from "../civil-registry/_lib";
import {
  assertKkAktif,
  assertNoActiveHead,
  mapDbError,
  maskNik,
  normalizeNik,
  normalizeProfile,
  STATUS_AKTIF,
  WargaProfile,
} from "./_lib";
import prisma from "@/lib/prisma";
import { encryptNik, hashNik } from "@/lib/nik-crypto";
import { Prisma } from "@/app/generated/prisma/client";
import { recordAuditLog } from "@/services/audit.service";

export async function createWarga(
  payload: Partial<WargaProfile> &
    Pick<
      WargaProfile,
      | "namaLengkap"
      | "jenisKelamin"
      | "tempatLahir"
      | "tanggalLahir"
      | "agamaId"
      | "statusPerkawinan"
      | "hubunganKeluarga"
    > & {
      kkId: string;
      nik: string;
      status: StatusWarga; // TETAP | KONTRAK
      statusSejak: Date;
      dicatatOleh: string; // user id pencatat (untuk riwayat)
    },
  auditContext?: AuditContext
) {
  const kkId = payload.kkId.trim();
  if (!kkId) throw new Error("KK_ID_REQUIRED");
  const dicatatOleh = payload.dicatatOleh.trim();
  if (!dicatatOleh) throw new Error("PENCATAT_REQUIRED");
  if (!STATUS_AKTIF.includes(payload.status)) throw new Error("INVALID_STATUS_AWAL");

  const nik = normalizeNik(payload.nik);
  const statusSejak = normalizeDate(payload.statusSejak, "INVALID_STATUS_SEJAK");
  const profile = normalizeProfile(payload);

  await assertKkAktif(kkId);
  if (payload.hubunganKeluarga === HubunganKeluarga.KEPALA_KELUARGA) {
    await assertNoActiveHead(kkId);
  }

  return await mapDbError(() =>
    prisma.$transaction(async (tx) => {
      const kk = await tx.kartuKeluarga.findUnique({
        where: { id: kkId },
        select: { rtId: true, rt: { select: { rwId: true } } },
      });

      const created = await tx.warga.create({
        // cast: profile bertipe UpdateInput, field wajib sudah dijamin oleh tipe payload
        data: {
          ...profile,
          kkId,
          nikEnc: encryptNik(nik),
          nikHash: hashNik(nik),
          status: payload.status,
          statusSejak,
          riwayatStatus: {
            create: {
              statusLama: null,
              statusBaru: payload.status,
              tanggalEfektif: statusSejak,
              dicatatOleh,
            },
          },
        } as Prisma.WargaUncheckedCreateInput,
        select: {
          id: true,
          kkId: true,
          namaLengkap: true,
          hubunganKeluarga: true,
          status: true,
          statusSejak: true,
        },
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? null,
        actorRole: auditContext?.actorRole ?? null,
        rwId: kk?.rt.rwId ?? null,
        rtId: kk?.rtId ?? null,
        aksi: "WARGA_CREATED",
        entitas: "warga",
        entitasId: created.id,
        ringkasan: `Menambahkan warga ${created.namaLengkap} (${maskNik(nik)})`,
        dataBaru: {
          kkId: created.kkId,
          nikMasked: maskNik(nik),
          namaLengkap: created.namaLengkap,
          hubunganKeluarga: created.hubunganKeluarga,
          status: created.status,
          statusSejak: created.statusSejak.toISOString(),
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return created;
    })
  );
}