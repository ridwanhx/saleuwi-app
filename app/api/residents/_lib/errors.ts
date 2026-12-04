import { NextResponse } from "next/server";

// kode error service -> [pesan, HTTP status]
const ERRORS: Record<string, [string, number]> = {
  UNAUTHENTICATED: ["Sesi tidak valid, silakan login kembali", 401],
  PENCATAT_REQUIRED: ["Sesi tidak valid, silakan login kembali", 401],
  WARGA_ID_REQUIRED: ["ID warga wajib diisi", 400],
  KK_ID_REQUIRED: ["ID Kartu Keluarga wajib diisi", 400],
  INVALID_NIK_FORMAT: ["Format NIK tidak valid (harus 16 digit angka)", 400],
  INVALID_NAMA: ["Nama wajib diisi (maks. 150 karakter, tanpa karakter terlarang)", 400],
  INVALID_TEMPAT_LAHIR: ["Tempat lahir wajib diisi (maks. 100 karakter, tanpa karakter terlarang)", 400],
  INVALID_TANGGAL_LAHIR: ["Tanggal lahir tidak valid (tidak boleh di masa depan)", 400],
  INVALID_TANGGAL_PERKAWINAN: ["Format tanggal perkawinan tidak valid", 400],
  INVALID_NO_HP: ["Format No. HP tidak valid (8-15 digit, boleh diawali +)", 400],
  INVALID_NO_PASPOR: ["Format No. paspor tidak valid (maks. 30 karakter)", 400],
  INVALID_NO_KITAP: ["Format No. KITAP tidak valid (maks. 30 karakter)", 400],
  INVALID_NAMA_AYAH: ["Format nama ayah tidak valid (maks. 150 karakter)", 400],
  INVALID_NAMA_IBU: ["Format nama ibu tidak valid (maks. 150 karakter)", 400],
  INVALID_STATUS_SEJAK: ["Format tanggal status berlaku sejak tidak valid", 400],
  INVALID_TANGGAL_EFEKTIF: ["Format tanggal efektif tidak valid", 400],
  INVALID_KETERANGAN: ["Format keterangan tidak valid (maks. 1000 karakter)", 400],
  INVALID_ALAMAT_TUJUAN: ["Format alamat tujuan tidak valid (maks. 500 karakter)", 400],
  INVALID_STATUS: ["Nilai status warga tidak valid", 400],
  INVALID_STATUS_AWAL: ["Warga baru hanya boleh berstatus Tetap atau Kontrak", 400],
  INVALID_JENIS_KELAMIN: ["Nilai jenis kelamin tidak valid", 400],
  INVALID_GOLONGAN_DARAH: ["Nilai golongan darah tidak valid", 400],
  INVALID_STATUS_PERKAWINAN: ["Nilai status perkawinan tidak valid", 400],
  INVALID_HUBUNGAN_KELUARGA: ["Nilai hubungan keluarga tidak valid", 400],
  INVALID_KEWARGANEGARAAN: ["Nilai kewarganegaraan tidak valid", 400],
  INVALID_AGAMA_ID: ["Agama wajib diisi", 400],
  INVALID_PENDIDIKAN_ID: ["Format ID pendidikan tidak valid", 400],
  INVALID_PEKERJAAN_ID: ["Format ID pekerjaan tidak valid", 400],
  REF_NOT_FOUND: ["Data referensi (agama, pendidikan, pekerjaan, atau berkas) tidak ditemukan", 400],
  KEPALA_BARU_REQUIRED: [
    "Kepala keluarga keluar dan masih ada anggota aktif. Tentukan kepala keluarga baru (kepalaBaruId)",
    400,
  ],
  KEPALA_BARU_INVALID: ["Kepala keluarga baru harus anggota aktif lain pada KK yang sama", 400],
  WARGA_NOT_FOUND: ["Data warga tidak ditemukan", 404],
  KK_NOT_FOUND: ["Data Kartu Keluarga tidak ditemukan", 404],
  NIK_ALREADY_EXISTS: ["NIK sudah terdaftar", 409],
  KK_NOT_ACTIVE: ["Kartu Keluarga tidak aktif, aktifkan kembali sebelum mengubah anggotanya", 409],
  KK_ALREADY_HAS_KEPALA: ["Kartu Keluarga ini sudah memiliki kepala keluarga aktif", 409],
  WARGA_NOT_ACTIVE: ["Warga tidak aktif (Pindah/Meninggal), data tidak dapat diubah", 409],
  WARGA_DECEASED: ["Warga berstatus Meninggal, status tidak dapat diubah lagi", 409],
  STATUS_UNCHANGED: ["Status warga sudah sama dengan status yang dipilih", 409],
};

export function errorResponse(error: unknown, label: string, fallback: string) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { status: false, message: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json(
        { status: false, message: "Anda tidak memiliki izin untuk mengakses resource ini" },
        { status: 403 }
      );
    }
  }
  
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { status: false, message: "Body request bukan JSON yang valid" },
      { status: 400 }
    );
  }

  const known = error instanceof Error ? ERRORS[error.message] : undefined;
  if (known) {
    return NextResponse.json({ status: false, message: known[0] }, { status: known[1] });
  }

  console.error(`Error ${label}:`, error);
  return NextResponse.json({ status: false, message: fallback }, { status: 500 });
}
