import { hasPermission, isSuperadmin, type SessionUser } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { readFromStorage } from "@/lib/storage";
import { normalizeAttachmentId } from "./_lib";

function canAccessAttachment(
  user: SessionUser,
  berkas: {
    diunggahOleh: string;
    pembayaranManual: {
      pembayaran: {
        kkId: string;
        kartuKeluarga: { rtId: string; rt: { rwId: string } };
      };
    }[];
    transaksiKas: { rtId: string; rt: { rwId: string } }[];
    laporanBulanan: {
      rtId: string;
      status: string;
      rt: { rwId: string };
    }[];
    penerimaBansos: {
      kartuKeluarga: { id: string; rtId: string; rt: { rwId: string } };
    }[];
    riwayatStatusWarga: {
      warga: {
        id: string;
        kkId: string;
        kartuKeluarga: { rtId: string; rt: { rwId: string } };
      };
    }[];
  }
): boolean {
  if (isSuperadmin(user)) return true;

  // Pemilik/pengunggah asli
  if (berkas.diunggahOleh === user.id) return true;

  // Bukti transfer manual — Warga pemilik KK 
  const canReadPaymentProof = berkas.pembayaranManual.some(({ pembayaran }) => {
    const scope = {
      kkId: pembayaran.kkId,
      rtId: pembayaran.kartuKeluarga.rtId,
      rwId: pembayaran.kartuKeluarga.rt.rwId,
    };
    return (
      hasPermission(user, "pembayaran:read", scope) ||
      hasPermission(user, "pembayaran:verify", scope)
    );
  });
  if (canReadPaymentProof) return true;

  // Bukti transaksi kas
  const canReadKas = berkas.transaksiKas.some((tx) =>
    hasPermission(user, "kas:read", { rtId: tx.rtId, rwId: tx.rt.rwId })
  );
  if (canReadKas) return true;

  // Lampiran laporan keuangan bulanan
  const canReadLaporan = berkas.laporanBulanan.some((lap) =>
    hasPermission(user, "laporan_keuangan:read", {
      rtId: lap.rtId,
      rwId: lap.rt.rwId,
    })
  );
  if (canReadLaporan) return true;

  // Dokumen bansos
  const canReadBansos = berkas.penerimaBansos.some((pb) =>
    hasPermission(user, "bansos:read", {
      kkId: pb.kartuKeluarga.id,
      rtId: pb.kartuKeluarga.rtId,
      rwId: pb.kartuKeluarga.rt.rwId,
    })
  );
  if (canReadBansos) return true;

  // Lampiran riwayat status warga
  const canReadWargaHistory = berkas.riwayatStatusWarga.some((rh) =>
    hasPermission(user, "residents:read", {
      wargaId: rh.warga.id,
      kkId: rh.warga.kkId,
      rtId: rh.warga.kartuKeluarga.rtId,
      rwId: rh.warga.kartuKeluarga.rt.rwId,
    })
  );
  if (canReadWargaHistory) return true;

  return false;
}

export async function retrieveAttachmentFile(id: string, user: SessionUser) {
  const attachmentId = normalizeAttachmentId(id);

  const berkas = await prisma.berkas.findUnique({
    where: { id: attachmentId },
    select: {
      id: true,
      storageKey: true,
      namaAsli: true,
      mimeType: true,
      diunggahOleh: true,
      pembayaranManual: {
        select: {
          pembayaran: {
            select: {
              kkId: true,
              kartuKeluarga: {
                select: {
                  rtId: true,
                  rt: { select: { rwId: true } },
                },
              },
            },
          },
        },
      },
      transaksiKas: {
        select: {
          rtId: true,
          rt: { select: { rwId: true } },
        },
      },
      laporanBulanan: {
        select: {
          rtId: true,
          status: true,
          rt: { select: { rwId: true } },
        },
      },
      penerimaBansos: {
        select: {
          kartuKeluarga: {
            select: {
              id: true,
              rtId: true,
              rt: { select: { rwId: true } },
            },
          },
        },
      },
      riwayatStatusWarga: {
        select: {
          warga: {
            select: {
              id: true,
              kkId: true,
              kartuKeluarga: {
                select: {
                  rtId: true,
                  rt: { select: { rwId: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!berkas) throw new Error("ATTACHMENT_NOT_FOUND");
  if (!canAccessAttachment(user, berkas)) {
    throw new Error("FORBIDDEN");
  }

  const buffer = await readFromStorage(berkas.storageKey);
  return {
    id: berkas.id,
    namaAsli: berkas.namaAsli,
    mimeType: berkas.mimeType,
    buffer,
  };
}