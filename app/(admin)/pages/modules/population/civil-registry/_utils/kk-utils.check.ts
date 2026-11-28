import assert from "node:assert/strict";
import { emptyKkForm, toFormValues, toKkPayload, validateKkPayload } from "./kk-form";
import { formatAlamat, formatDate, formatLabel, formatWilayah, toKkStatus } from "./kk-formatters";

assert.equal(formatWilayah({ nomor: 3, rw: { kode: "05" } }), "RT 03 / RW 05");
assert.equal(formatWilayah({ nomor: 3 }), "RT 03");
assert.equal(formatWilayah(null), "-");

assert.equal(toKkStatus("nonaktif"), "NONAKTIF");
assert.equal(toKkStatus("???"), "AKTIF");
assert.equal(formatLabel("KEPALA_KELUARGA"), "Kepala Keluarga");
assert.equal(
  formatAlamat({ alamatJalan: "Jl. Mawar", blok: "B", nomorRumah: "12" }),
  "Jl. Mawar, Blok B No. 12",
);
assert.equal(formatDate(null), "-");
assert.equal(formatDate("2026-01-05T00:00:00.000Z"), formatDate("2026-01-05T23:00:00.000Z"));

const payload = toKkPayload({
  ...emptyKkForm(),
  rtId: " rt-1 ",
  noKk: " ",
  alamatJalan: " Jl. Mawar ",
  nomorRumah: "12",
  blok: " ",
});
assert.equal(payload.rtId, "rt-1");
assert.ok(!("noKk" in payload), "noKk kosong tidak dikirim");
assert.equal(payload.blok, null);
assert.equal(validateKkPayload(payload, false), null);
assert.equal(validateKkPayload(payload, true), "No. KK wajib diisi.");
assert.equal(validateKkPayload({ ...payload, noKk: "123" }, true), "No. KK harus 16 digit angka.");
assert.equal(validateKkPayload({ ...payload, rtId: "" }, false), "RT wajib dipilih.");

const form = toFormValues({
  id: "1", rtId: "rt-1", noKk: "************0001", alamatJalan: "Jl. A", blok: null,
  nomorRumah: "1", kodePos: null, tanggalDikeluarkan: "2020-02-03T00:00:00.000Z",
  tanggalTerdaftar: "2021-04-05T00:00:00.000Z", status: "AKTIF", rt: null,
  kepalaKeluarga: null, jumlahJiwa: 0,
});
assert.equal(form.noKk, "");
assert.equal(form.tanggalDikeluarkan, "2020-02-03");
assert.equal(form.tanggalTerdaftar, "2021-04-05");

console.log("kk-utils.check: OK");
