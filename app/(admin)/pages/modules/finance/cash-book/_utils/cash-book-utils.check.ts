// Jalankan: npx tsx cash-book-utils.check.ts
import assert from "node:assert";
import type { CashEntry } from "../_types/cash-book";
import { withRunningBalance } from "./cash-book-utils";

const entry = (arah: "MASUK" | "KELUAR", nominal: number) =>
  ({ nominal, kategori: { arah } }) as CashEntry;

assert.deepStrictEqual(
  withRunningBalance([entry("MASUK", 500), entry("KELUAR", 800)], 100).map((e) => e.saldo),
  [600, -200],
);
console.log("OK");
