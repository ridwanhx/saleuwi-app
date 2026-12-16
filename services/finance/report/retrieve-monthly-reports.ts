import { Prisma } from "@/app/generated/prisma/client";
import { StatusLaporan } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { normalizePeriode, type FinanceScopeFilter } from "../_lib";

export async function retrieveMonthlyReports(options?: {
  scope?: FinanceScopeFilter;
  rtId?: string;
  periode?: string;
  status?: StatusLaporan;
  publishedOnly?: boolean;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, Math.floor(options?.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options?.pageSize ?? 20)));
  const periodeDate = options?.periode ? normalizePeriode(options.periode) : undefined;

  const scopeOr: Prisma.LaporanKeuanganBulananWhereInput[] = [];
  if (options?.scope && !options.scope.isGlobal) {
    if (options.scope.rwIds.length > 0) {
      scopeOr.push({ rt: { rwId: { in: options.scope.rwIds } } });
    }
    if (options.scope.rtIds.length > 0) {
      scopeOr.push({ rtId: { in: options.scope.rtIds } });
    }
    if (scopeOr.length === 0) return { data: [], total: 0, page, pageSize };
  }

  const where: Prisma.LaporanKeuanganBulananWhereInput = {
    AND: [
      ...(scopeOr.length > 0 ? [{ OR: scopeOr }] : []),
      ...(options?.rtId ? [{ rtId: options.rtId }] : []),
      ...(periodeDate ? [{ periode: periodeDate }] : []),
      ...(options?.publishedOnly
        ? [{ status: StatusLaporan.DIPUBLIKASIKAN }]
        : options?.status
          ? [{ status: options.status }]
          : []),
    ],
  };

  const [total, rows] = await prisma.$transaction([
    prisma.laporanKeuanganBulanan.count({ where }),
    prisma.laporanKeuanganBulanan.findMany({
      where,
      select: {
        id: true,
        rtId: true,
        periode: true,
        saldoAwal: true,
        totalMasuk: true,
        totalKeluar: true,
        saldoAkhir: true,
        status: true,
        dipublikasikanPada: true,
        berkasId: true,
        createdAt: true,
        rt: { select: { id: true, nomor: true, rw: { select: { id: true, kode: true } } } },
        berkas: { select: { id: true, namaAsli: true, mimeType: true } },
      },
      orderBy: [{ periode: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const data = rows.map(
    ({ saldoAwal, totalMasuk, totalKeluar, saldoAkhir, ...rest }) => ({
      ...rest,
      saldoAwal: Number(saldoAwal),
      totalMasuk: Number(totalMasuk),
      totalKeluar: Number(totalKeluar),
      saldoAkhir: Number(saldoAkhir),
    })
  );

  return { data, total, page, pageSize };
}