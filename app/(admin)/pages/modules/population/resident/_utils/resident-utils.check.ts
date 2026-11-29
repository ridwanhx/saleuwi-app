// Self-check: npx tsx app/pages/resident/_utils/resident-utils.check.ts
import assert from "node:assert/strict";
import type { ResidentEditData, ResidentFormValues } from "../_types/resident";
import { formatWilayah } from "./resident-detail-mapper";
import {
  emptyResidentForm,
  REQUIRED_MESSAGE,
  toCreatePayload,
  toFormValues,
  toUpdatePayload,
  validateResidentForm,
} from "./resident-form";
import {
  defaultNextStatus,
  formatDate,
  getLabel,
  getStatusBadgeVariant,
  isActiveStatus,
} from "./resident-formatters";

// ---- formatter
assert.equal(formatDate(null), "-");
assert.equal(formatDate("bukan-tanggal", "x"), "x");
assert.equal(formatDate("1990-05-01T00:00:00.000Z"), formatDate("1990-05-01T23:00:00.000Z")); // DATE tidak bergeser
assert.ok(isActiveStatus("TETAP") && isActiveStatus("KONTRAK"));
assert.ok(!isActiveStatus("PINDAH") && !isActiveStatus(null));
assert.equal(defaultNextStatus("TETAP"), "PINDAH");
assert.equal(defaultNextStatus("PINDAH"), "TETAP");
assert.equal(getLabel([{ id: "A", label: "Aaa" }], "A"), "Aaa");
assert.equal(getLabel([{ id: "A", label: "Aaa" }], "Z"), "Z");
assert.equal(getLabel([], null), "-");
assert.equal(getStatusBadgeVariant("TETAP"), "success");
assert.equal(getStatusBadgeVariant("MENINGGAL"), "warning");
assert.equal(formatWilayah({ nomor: 3, rw: { kode: "05" } }, "-"), "RT 03 / RW 05");
assert.equal(formatWilayah(null, "-"), "-");

// ---- validasi form
const valid: ResidentFormValues = {
  ...emptyResidentForm(),
  kkId: "kk-1",
  nik: "3215012345678901",
  namaLengkap: " Budi ",
  tempatLahir: "Bekasi",
  tanggalLahir: "1990-05-01",
  agamaId: "1",
};
assert.equal(validateResidentForm(valid, "create"), null);
assert.match(validateResidentForm({ ...valid, kkId: "" }, "create") ?? "", /Kartu Keluarga/);
assert.match(validateResidentForm({ ...valid, nik: "123" }, "create") ?? "", /16 digit/);
assert.equal(validateResidentForm({ ...valid, namaLengkap: "  " }, "create"), REQUIRED_MESSAGE);
assert.equal(validateResidentForm({ ...valid, agamaId: "" }, "update"), REQUIRED_MESSAGE);
// edit: NIK kosong = tidak diubah (valid); terisi harus 16 digit
assert.equal(validateResidentForm({ ...valid, nik: "", kkId: "" }, "update"), null);
assert.match(validateResidentForm({ ...valid, nik: "12ab" }, "update") ?? "", /16 digit/);

// ---- payload
const create = toCreatePayload({ ...valid, noHp: " ", pendidikanId: "", golonganDarah: "O" });
assert.equal(create.namaLengkap, "Budi");
assert.equal(create.agamaId, 1);
assert.equal(create.pendidikanId, null);
assert.equal(create.noHp, null);
assert.equal(create.golonganDarah, "O");
assert.equal(create.kkId, "kk-1");
assert.equal(create.status, "TETAP");

const update = toUpdatePayload({ ...valid, nik: "" });
assert.ok(!("nik" in update)); // NIK tidak dikirim bila kosong
assert.ok(!("kkId" in update) && !("status" in update));
assert.equal(toUpdatePayload(valid).nik, "3215012345678901");

// ---- data detail -> form
const data: ResidentEditData = {
  namaLengkap: "Siti",
  jenisKelamin: "PEREMPUAN",
  tempatLahir: "Bogor",
  tanggalLahir: "1992-02-03T00:00:00.000Z",
  golonganDarah: null,
  statusPerkawinan: "KAWIN_TERCATAT",
  tanggalPerkawinan: null,
  hubunganKeluarga: "ISTRI",
  kewarganegaraan: "WNI",
  noPaspor: null,
  noKitap: null,
  namaAyah: null,
  namaIbu: "Ani",
  noHp: null,
  agama: { id: 2 },
  pendidikan: null,
  pekerjaan: { id: 9 },
};
const form = toFormValues(data);
assert.equal(form.tanggalLahir, "1992-02-03");
assert.equal(form.agamaId, "2");
assert.equal(form.pendidikanId, "");
assert.equal(form.pekerjaanId, "9");
assert.equal(form.nik, ""); // NIK lama tidak pernah dimuat ke form
assert.equal(form.golonganDarah, "");

console.log("resident-utils.check: OK");
