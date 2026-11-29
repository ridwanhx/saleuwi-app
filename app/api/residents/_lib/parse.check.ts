import assert from "node:assert";
import { oneOf, parseCreateProfile, parseProfile } from "./parse";
import { StatusWarga } from "@/app/generated/prisma/client";

const full = { namaLengkap: " Budi ", jenisKelamin: "LAKI_LAKI", tempatLahir: "Bekasi", tanggalLahir: "1990-05-01",
  agamaId: "1", statusPerkawinan: "KAWIN_TERCATAT", hubunganKeluarga: "KEPALA_KELUARGA" };

// create: lengkap lolos, tipe dikonversi
const ok = parseCreateProfile(full);
assert.equal(ok.agamaId, 1);
assert.ok(ok.tanggalLahir instanceof Date);
assert.equal(ok.golonganDarah, undefined); // tidak dikirim -> tidak diset (default DB / null)

// create: field wajib hilang -> ditolak dengan kode spesifik
assert.throws(() => parseCreateProfile({}), { message: "INVALID_JENIS_KELAMIN" });
assert.throws(() => parseCreateProfile({ ...full, agamaId: undefined }), { message: "INVALID_AGAMA_ID" });
assert.ok(isNaN(parseCreateProfile({ ...full, tanggalLahir: undefined }).tanggalLahir.getTime())); // diteruskan -> service: INVALID_TANGGAL_LAHIR
assert.equal(parseCreateProfile({ ...full, namaLengkap: undefined }).namaLengkap, ""); // -> service: INVALID_NAMA

// enum tidak valid -> 400, bukan error Prisma 500
assert.throws(() => parseCreateProfile({ ...full, hubunganKeluarga: "BAPAK" }), { message: "INVALID_HUBUNGAN_KELUARGA" });
assert.throws(() => oneOf(StatusWarga, "HILANG", "INVALID_STATUS"), { message: "INVALID_STATUS" });

// patch: hanya field yang dikirim; null dihormati untuk field opsional
assert.deepEqual(Object.keys(parseProfile({ noHp: "0812" })), ["noHp"]);
assert.equal(parseProfile({ golonganDarah: null }).golonganDarah, null);
assert.equal(parseProfile({ pendidikanId: null }).pendidikanId, null);
assert.equal(parseProfile({ tanggalPerkawinan: null }).tanggalPerkawinan, null);
assert.deepEqual(parseProfile({}), {});
assert.equal(parseProfile({ namaLengkap: null }).namaLengkap, ""); // dikosongkan -> ditolak service
assert.throws(() => parseProfile({ agamaId: "abc" }), { message: "INVALID_AGAMA_ID" });
console.log("parse OK");
