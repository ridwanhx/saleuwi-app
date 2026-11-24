import Link from "next/link";
import prisma from "@/lib/prisma";
import { UserRoleDetailData } from "../../_types/user-role-detail";
import { UserRoleDetailContent } from "../../components/detail/user-role-detail-content";
import { UserRoleDetailFallback } from "../../components/detail/user-role-detail-fallback";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface UserRoleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function UserRoleDetailPage({
  params,
}: UserRoleDetailPageProps) {
  const { id } = await params;
  const userRoleId = id.trim();

  if (!UUID_REGEX.test(userRoleId)) {
    return (
      <section className="space-y-4">
        <UserRoleDetailFallback message="Format ID penugasan role tidak valid." />
      </section>
    );
  }

  const record = await prisma.userRole.findUnique({
    where: { id: userRoleId },
    select: {
      id: true,
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      createdAt: true,
      updatedAt: true,
      role: {
        select: {
          id: true,
          kode: true,
          nama: true,
          levelScope: true,
        },
      },
      rw: {
        select: {
          id: true,
          kode: true,
          nama: true,
        },
      },
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
          rwId: true,
        },
      },
      user: {
        select: {
          id: true,
          nik: true,
          email: true,
          noHp: true,
          warga: {
            select: {
              namaLengkap: true,
            },
          },
        },
      },
    },
  });

  if (!record) {
    return (
      <section className="space-y-4">
        <UserRoleDetailFallback message="Data penugasan role tidak ditemukan." />
      </section>
    );
  }

  const histories = await prisma.userRole.findMany({
    where: { userId: record.userId },
    select: {
      id: true,
      userId: true,
      roleId: true,
      rwId: true,
      rtId: true,
      berlakuMulai: true,
      berlakuSampai: true,
      isAktif: true,
      createdAt: true,
      updatedAt: true,
      role: {
        select: {
          id: true,
          kode: true,
          nama: true,
          levelScope: true,
        },
      },
      rw: {
        select: {
          id: true,
          kode: true,
          nama: true,
        },
      },
      rt: {
        select: {
          id: true,
          nomor: true,
          nama: true,
          rwId: true,
        },
      },
    },
    orderBy: [{ isAktif: "desc" }, { berlakuMulai: "desc" }],
  });

  const detailData: UserRoleDetailData = {
    id: record.id,
    userId: record.userId,
    roleId: record.roleId,
    rwId: record.rwId,
    rtId: record.rtId,
    berlakuMulai: record.berlakuMulai.toISOString(),
    berlakuSampai: record.berlakuSampai
      ? record.berlakuSampai.toISOString()
      : null,
    isAktif: record.isAktif,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    role: record.role,
    rw: record.rw,
    rt: record.rt,
    user: {
      id: record.user.id,
      nik: record.user.nik,
      email: record.user.email,
      noHp: record.user.noHp,
      namaLengkap: record.user.warga?.namaLengkap ?? null,
    },
    riwayatPenugasan: histories.map((item) => ({
      id: item.id,
      userId: item.userId,
      roleId: item.roleId,
      rwId: item.rwId,
      rtId: item.rtId,
      berlakuMulai: item.berlakuMulai.toISOString(),
      berlakuSampai: item.berlakuSampai
        ? item.berlakuSampai.toISOString()
        : null,
      isAktif: item.isAktif,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      role: item.role,
      rw: item.rw,
      rt: item.rt,
    })),
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">
            Detail Penugasan Role
          </h1>
          <p className="text-sm text-neutral-500">
            Informasi lengkap hak akses, cakupan wilayah RW/RT, dan riwayat
            penugasan user.
          </p>
        </div>

        <Link
          href={`/user-role?userId=${encodeURIComponent(record.userId)}`}
          className="rounded-md border px-3.5 py-1.5 text-sm font-medium hover:bg-neutral-50"
        >
          Kembali
        </Link>
      </div>

      <UserRoleDetailContent detail={detailData} />
    </section>
  );
}