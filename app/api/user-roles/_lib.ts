export const ERROR_RESPONSE_MAP: Record<
  string,
  { status: number; message: string }
> = {
  UNAUTHENTICATED: {
    status: 401,
    message: "Sesi tidak valid, silakan login kembali",
  },
  FORBIDDEN: {
    status: 403,
    message: "Anda tidak memiliki izin untuk aksi ini",
  },
  CANNOT_REVOKE_SELF: {
    status: 400,
    message: "Anda tidak dapat mencabut role Ketua RW milik sendiri",
  },
  INVALID_USER_ID: { status: 400, message: "Format ID user tidak valid" },
  INVALID_ROLE_ID: { status: 400, message: "ID role tidak valid" },
  INVALID_RW_ID: { status: 400, message: "Format ID RW tidak valid" },
  INVALID_RT_ID: { status: 400, message: "Format ID RT tidak valid" },
  RW_ID_REQUIRED_FOR_RW_SCOPE: {
    status: 400,
    message: "RW wajib dipilih untuk role dengan scope RW",
  },
  RT_ID_REQUIRED_FOR_RT_SCOPE: {
    status: 400,
    message: "RT wajib dipilih untuk role dengan scope RT",
  },
  RT_DOES_NOT_BELONG_TO_RW: {
    status: 400,
    message: "RT yang dipilih tidak berada di bawah RW tersebut",
  },
  INVALID_BERLAKU_MULAI: {
    status: 400,
    message: "Format tanggal berlaku mulai tidak valid",
  },
  INVALID_BERLAKU_SAMPAI: {
    status: 400,
    message: "Format tanggal berlaku sampai tidak valid",
  },
  INVALID_DATE_RANGE: {
    status: 400,
    message:
      "Tanggal berlaku sampai tidak boleh lebih awal dari tanggal berlaku mulai",
  },
  USER_NOT_FOUND: { status: 404, message: "User tidak ditemukan" },
  ROLE_NOT_FOUND: { status: 404, message: "Role tidak ditemukan" },
  RW_NOT_FOUND: { status: 404, message: "Data RW tidak ditemukan" },
  RT_NOT_FOUND: { status: 404, message: "Data RT tidak ditemukan" },
  USER_NOT_ACTIVE: {
    status: 409,
    message: "Role hanya dapat diberikan kepada user dengan status AKTIF",
  },
  USER_ROLE_OVERLAP: {
    status: 409,
    message:
      "User sudah memiliki role aktif yang sama pada wilayah dan periode yang tumpang tindih",
  },

  INVALID_USER_ROLE_ID: {
    status: 400,
    message: "Format ID penugasan role tidak valid",
  },
  USER_ROLE_NOT_FOUND: {
    status: 404,
    message: "Data penugasan role tidak ditemukan",
  },
  USER_ROLE_ALREADY_REVOKED: {
    status: 409,
    message: "Role ini sudah dicabut sebelumnya",
  },

  POSITION_ALREADY_OCCUPIED: {
    message: "Posisi jabatan pada wilayah dan periode ini sudah diisi oleh pengurus aktif lain.",
    status: 409,
  },

  CANNOT_REVOKE_LAST_SUPERADMIN: {
    status: 409,
    message: "Tidak dapat mencabut atau menonaktifkan Superadmin aktif terakhir",
  },
};
