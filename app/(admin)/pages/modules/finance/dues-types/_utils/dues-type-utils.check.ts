import assert from "node:assert/strict";
import {
  EMPTY_DUES_TYPE_FORM,
  toCreatePayload,
  toUpdatePayload,
  validateDuesTypeForm,
  validateTariff,
} from "./dues-type-form";
import {
  formatTariffRange,
  formatWilayah,
  getActiveTariffs,
  getRtOptions,
  getTariffStatus,
} from "./dues-type-formatters";
import type { DuesType, Tariff } from "../_types/dues-type";

const tariff = (nominal: number, mulai: string, sampai: string | null = null): Tariff => ({
  id: `${nominal}-${mulai}`,
  namaKategori: "Tetap",
  nominal,
  berlakuMulai: `${mulai}T00:00:00.000Z`,
  berlakuSampai: sampai ? `${sampai}T00:00:00.000Z` : null,
});

const TODAY = "2026-12-15";
assert.equal(getTariffStatus(tariff(1, "2026-12-16"), TODAY), "AKAN_DATANG");
assert.equal(getTariffStatus(tariff(1, "2026-01-01", "2026-12-14"), TODAY), "BERAKHIR");
assert.equal(getTariffStatus(tariff(1, "2026-01-01", "2026-12-15"), TODAY), "BERLAKU");
assert.equal(getTariffStatus(tariff(1, "2026-12-15"), TODAY), "BERLAKU");
assert.equal(
  getActiveTariffs([tariff(1, "2026-01-01", "2026-06-01"), tariff(2, "2026-06-02")], TODAY).length,
  1,
);

const plain = (text: string | null) => text?.replace(/\s/g, " ");
assert.equal(formatTariffRange([]), null);
assert.equal(plain(formatTariffRange([tariff(25000, "2026-01-01")])), "Rp 25.000");
assert.equal(
  plain(formatTariffRange([tariff(50000, "2026-01-01"), tariff(25000, "2026-01-01")])),
  "Rp 25.000 – Rp 50.000",
);

const rt = { id: "rt1", nomor: 3, rw: { id: "rw1", kode: "05" } };
assert.equal(formatWilayah(rt), "RT 03 / RW 05");
const item = { rt } as DuesType;
assert.deepEqual(getRtOptions([item, item]), [{ id: "rt1", label: "RT 03 / RW 05" }]);

const base = { ...EMPTY_DUES_TYPE_FORM, rtId: "rt1", kode: " sampah ", nama: " Iuran Sampah " };
assert.equal(validateDuesTypeForm(base, "create"), null);
assert.ok(validateDuesTypeForm({ ...base, kode: "a" }, "create"));
assert.ok(validateDuesTypeForm({ ...base, rtId: "" }, "create"));
assert.equal(validateDuesTypeForm({ ...base, rtId: "" }, "edit"), null);
assert.ok(validateDuesTypeForm({ ...base, tarif: { ...base.tarif, nominal: "10" } }, "create"));

const fullTarif = {
  namaKategori: " Tetap ",
  nominal: " 25000 ",
  berlakuMulai: "2026-01-01",
  berlakuSampai: "",
};
assert.equal(validateTariff(fullTarif), null);
assert.ok(validateTariff({ ...fullTarif, nominal: "-5" }));
assert.ok(validateTariff({ ...fullTarif, berlakuSampai: "2025-12-31" }));

assert.deepEqual(toCreatePayload(base), {
  kode: "SAMPAH",
  nama: "Iuran Sampah",
  isAktif: true,
  rtId: "rt1",
});
assert.deepEqual(toCreatePayload({ ...base, status: "NONAKTIF", tarif: fullTarif }), {
  kode: "SAMPAH",
  nama: "Iuran Sampah",
  isAktif: false,
  rtId: "rt1",
  tarifAwal: { namaKategori: "Tetap", nominal: 25000, berlakuMulai: "2026-01-01" },
});
assert.deepEqual(toUpdatePayload(base), { kode: "SAMPAH", nama: "Iuran Sampah", isAktif: true });

console.log("dues-type-utils.check: OK");
