import assert from "node:assert/strict";
import { formatWilayah } from "./user-detail-mapper";
import { hasIdentity, toUserPayload } from "./user-form";
import { formatDate, toUserStatus } from "./user-formatters";

const FB = "fallback";
assert.equal(
  formatWilayah({ nomor: 3, rw: { kode: "05" } }, FB),
  "RT 03 / RW 05",
);
assert.equal(
  formatWilayah({ nomor: 3, rw: { nama: "Mawar" } }, FB),
  "RT 03 / Mawar",
);
assert.equal(formatWilayah({ nomor: 3 }, FB), "RT 03");
assert.equal(formatWilayah({ rw: { kode: "05" } }, FB), "RT - / RW 05");
assert.equal(formatWilayah(null, FB), FB);
assert.equal(formatWilayah(undefined, FB), FB);

assert.equal(toUserStatus("nonaktif"), "NONAKTIF");
assert.equal(toUserStatus("???"), "AKTIF");
assert.equal(toUserStatus(null), "AKTIF");

const payload = toUserPayload({
  nik: " 123 ",
  email: "  ",
  noHp: "",
  status: "AKTIF",
  password: "",
});
assert.deepEqual(payload, {
  nik: "123",
  email: null,
  noHp: null,
  status: "AKTIF",
});
assert.ok(hasIdentity(payload));
assert.ok(
  !hasIdentity({ nik: null, email: null, noHp: null, status: "AKTIF" }),
);

assert.equal(formatDate(null), "-");
assert.equal(formatDate("bukan-tanggal", "date", "x"), "x");
assert.notEqual(formatDate("2026-11-23T09:40:00Z"), "-");

console.log("user-utils.check: OK");
