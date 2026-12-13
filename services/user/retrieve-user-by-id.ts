import { decryptNoKk } from "@/lib/nik-crypto";
import prisma from "@/lib/prisma";

export async function retrieveUserById(
  id: string,
  options?: { includeDeleted?: boolean }
) {
  const userId = id.trim();
  if (!userId) {
    throw new Error("USER_ID_REQUIRED");
  }

  const includeDeleted = options?.includeDeleted ?? false;

  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      ...(includeDeleted ? {} : { deletedAt: null }),
    },
    select: {
      id: true,
      nik: true,
      email: true,
      noHp: true,
      wargaId: true,
      status: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
      warga: {
        select: {
          id: true,
          namaLengkap: true,
          jenisKelamin: true,
          status: true,
          kartuKeluarga: {
            select: {
              id: true,
              noKkEnc: true,
              rt: {
                select: {
                  id: true,
                  nomor: true,
                  rw: {
                    select: {
                      id: true,
                      kode: true,
                      nama: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      userRoles: {
        where: {
          isAktif: true,
        },
        select: {
          id: true,
          rwId: true,
          rtId: true,
          berlakuMulai: true,
          berlakuSampai: true,
          isAktif: true,
          role: {
            select: {
              id: true,
              kode: true,
              nama: true,
              levelScope: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  if (!user.warga?.kartuKeluarga) {
    return {
      ...user,
      warga: user.warga ? { ...user.warga, kartuKeluarga: null } : null,
    };
  }

  const { noKkEnc, ...kkRest } = user.warga.kartuKeluarga;
  return {
    ...user,
    warga: {
      ...user.warga,
      kartuKeluarga: {
        ...kkRest,
        noKk: decryptNoKk(noKkEnc),
      },
    },
  };
}