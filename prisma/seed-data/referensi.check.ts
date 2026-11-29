// Self-check: npx tsx prisma/seed-data/referensi.check.ts
import assert from "node:assert/strict";
import { AGAMA_SEED, PEKERJAAN_SEED, PENDIDIKAN_SEED } from "./referensi";

// batas kolom sesuai schema.prisma: kode VarChar(10) unik; nama VarChar(50/60/100)
const check = (label: string, rows: readonly { kode: string; nama: string }[], maxNama: number) => {
  assert.equal(new Set(rows.map((r) => r.kode)).size, rows.length, `${label}: kode duplikat`);
  assert.equal(new Set(rows.map((r) => r.nama)).size, rows.length, `${label}: nama duplikat`);
  for (const r of rows) {
    assert.ok(r.kode.length > 0 && r.kode.length <= 10, `${label}: kode "${r.kode}" > 10 karakter`);
    assert.ok(r.nama.length > 0 && r.nama.length <= maxNama, `${label}: nama "${r.nama}" > ${maxNama} karakter`);
    assert.equal(r.nama, r.nama.trim(), `${label}: spasi berlebih pada "${r.nama}"`);
  }
};

check("agama", AGAMA_SEED, 50);
check("pendidikan", PENDIDIKAN_SEED, 60);
check("pekerjaan", PEKERJAAN_SEED, 100);

assert.deepEqual(
  PENDIDIKAN_SEED.map((p) => p.urutan),
  PENDIDIKAN_SEED.map((_, i) => i + 1),
  "pendidikan: urutan harus 1..n tanpa lompat",
);

console.log(`referensi.check: OK (${AGAMA_SEED.length} agama, ${PENDIDIKAN_SEED.length} pendidikan, ${PEKERJAAN_SEED.length} pekerjaan)`);
