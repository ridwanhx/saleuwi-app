import assert from "node:assert/strict";
import { EMPTY_RW_FORM, formatRt, toRtPayload, toRwFormValues, toRwPayload } from "./region-form";

assert.equal(formatRt(3), "RT 03");
assert.equal(formatRt(120), "RT 120");

assert.deepEqual(toRtPayload({ rwId: "a", nomor: " 3 ", nama: "  " }), {
  rwId: "a",
  nomor: 3,
  nama: null,
});
assert.ok(Number.isNaN(toRtPayload({ rwId: "a", nomor: "", nama: "" }).nomor));

const rw = toRwPayload({ ...EMPTY_RW_FORM, kode: " rw-05 ", nama: " Mawar " });
assert.equal(rw.kode, "RW-05");
assert.equal(rw.nama, "Mawar");

// field tambahan dari API (createdAt, _count) tidak boleh bocor ke form
const base = { id: "1", kode: "05", nama: "Mawar", kelurahan: "a", kecamatan: "b", kotaKabupaten: "c", provinsi: "d" };
assert.deepEqual(
  Object.keys(toRwFormValues({ ...base, createdAt: "x", _count: { rt: 1, userRoles: 0 } })).sort(),
  ["kecamatan", "kelurahan", "kode", "kotaKabupaten", "nama", "provinsi"],
);

console.log("region-utils.check: OK");
