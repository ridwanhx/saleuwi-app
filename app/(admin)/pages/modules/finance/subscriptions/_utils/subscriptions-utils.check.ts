import assert from "node:assert/strict";
import {
  formatDate,
  formatRt,
  formatRupiah,
  getActiveTariffs,
  todayInput,
} from "./subscriptions-formatters";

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

console.log("subscriptions-utils.check: OK");
