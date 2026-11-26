import Link from "next/link";
import { retrieveUserRoleDetail } from "@/services/user-role.service";
import { UserRoleItem } from "../../_types/user-role";
import { UserRoleDetailContent } from "../../components/detail/user-role-detail-content";
import { UserRoleDetailFallback } from "../../components/detail/user-role-detail-fallback";

interface UserRoleDetailPageProps {
  params: Promise<{ id: string }>;
}

type ServiceItem = NonNullable<
  Awaited<ReturnType<typeof retrieveUserRoleDetail>>
>["record"];

const toItemDto = (item: Omit<ServiceItem, "user">): UserRoleItem => ({
  ...item,
  berlakuMulai: item.berlakuMulai.toISOString(),
  berlakuSampai: item.berlakuSampai?.toISOString() ?? null,
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
});

export default async function UserRoleDetailPage({
  params,
}: UserRoleDetailPageProps) {
  const { id } = await params;

  const detail = await retrieveUserRoleDetail(id).catch((error) => {
    if (error instanceof Error && error.message === "INVALID_USER_ROLE_ID") {
      return null;
    }
    throw error;
  });

  if (!detail) {
    return (
      <section className="space-y-4">
        <UserRoleDetailFallback message="Data penugasan role tidak ditemukan atau ID tidak valid." />
      </section>
    );
  }

  const { record, riwayat } = detail;
  const { user, ...item } = record;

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

      <UserRoleDetailContent
        detail={{
          ...toItemDto(item),
          user: {
            id: user.id,
            nik: user.nik,
            email: user.email,
            noHp: user.noHp,
            namaLengkap: user.warga?.namaLengkap ?? null,
          },
          riwayatPenugasan: riwayat.map(toItemDto),
        }}
      />
    </section>
  );
}