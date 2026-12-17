import assert from "node:assert/strict";
import type { DuesTypeOption } from "../_types/bills";
import {
  currentPeriode,
  formatDate,
  formatRt,
  formatRupiah,
  getActiveTariffs,
  getBillBadgeVariant,
  getRtOptions,
  isOverdue,
  todayInput,
} from "./bills-formatters";

const NOW = new Date("2026-12-17T03:00:00Z");

assert.equal(formatRupiah(150000).replace(/\s/g, " "), "Rp 150.000");
assert.equal(formatRt(3), "RT 03");
assert.equal(formatRt(null), "-");

assert.equal(formatDate(null), "-");
assert.equal(formatDate("bukan-tanggal", "date", "x"), "x");
// @db.Date tengah malam UTC tidak boleh bergeser hari/bulan
assert.ok(formatDate("2026-12-01T00:00:00.000Z", "monthYear").includes("2026"));
assert.ok(formatDate("2026-12-01T00:00:00.000Z", "date").startsWith("01"));

assert.equal(todayInput(NOW), "2026-12-17");
assert.equal(currentPeriode(NOW), "2026-12");

assert.ok(isOverdue({ status: "BELUM_BAYAR", jatuhTempo: "2026-12-10T00:00:00.000Z" }, NOW));
assert.ok(!isOverdue({ status: "BELUM_BAYAR", jatuhTempo: "2026-12-17T00:00:00.000Z" }, NOW));
assert.ok(!isOverdue({ status: "LUNAS", jatuhTempo: "2026-12-10T00:00:00.000Z" }, NOW));

const tariff = (id: string, berlakuSampai: string | null) => ({
  id,
  namaKategori: id,
  nominal: 1,
  berlakuMulai: "2026-01-01",
  berlakuSampai,
});
assert.deepEqual(
  getActiveTariffs([tariff("a", null), tariff("b", "2026-06-30"), tariff("c", "2026-12-17")], NOW).map(
    (t) => t.id,
  ),
  ["a", "c"],
);

const due = (id: string, rtId: string): DuesTypeOption => ({
  id,
  rtId,
  kode: id,
  nama: id,
  isAktif: true,
  rt: { id: rtId, nomor: 3, rw: { id: "rw", kode: "05" } },
  tarifIuran: [],
});
assert.deepEqual(getRtOptions([due("x", "rt1"), due("y", "rt1")]), [
  { id: "rt1", label: "RT 03 / RW 05" },
]);

assert.equal(getBillBadgeVariant("lunas"), "success");
assert.equal(getBillBadgeVariant("BELUM_BAYAR"), "warning");

console.log("bills-utils.check: OK");
