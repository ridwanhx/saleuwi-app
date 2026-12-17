import assert from "node:assert/strict";
import { emptyManualForm, toManualPayload, validateManualForm } from "./payment-form";
import { formatPeriode, formatRupiah, formatDate } from "./payment-formatters";

assert.equal(formatRupiah(15000).replace(/\s/g, " "), "Rp 15.000");
assert.equal(formatPeriode("2026-11-01T00:00:00.000Z"), "Nov 2026");
assert.equal(formatDate(null), "-");
assert.equal(formatDate("bukan-tanggal", "date", "x"), "x");

const png = new File(["x"], "bukti.png", { type: "image/png" });
const form = emptyManualForm();
assert.equal(validateManualForm(form, png), null);
assert.ok(validateManualForm(form, null));
assert.ok(validateManualForm({ ...form, tanggalTransfer: "2999-01-01" }, png));
assert.ok(validateManualForm(form, new File(["x"], "a.exe", { type: "application/x-msdownload" })));
assert.ok(
  validateManualForm(form, new File([new Uint8Array(5 * 1024 * 1024 + 1)], "b.pdf", { type: "application/pdf" })),
);

assert.deepEqual(
  toManualPayload({
    kkId: "kk",
    tagihanIds: ["t1"],
    berkasId: "b1",
    manual: { bankPengirim: " BCA ", namaPengirim: "  ", tanggalTransfer: "2026-12-01" },
  }),
  {
    kkId: "kk",
    tagihanIds: ["t1"],
    berkasId: "b1",
    tanggalTransfer: "2026-12-01",
    bankPengirim: "BCA",
    namaPengirim: null,
  },
);

console.log("payment-utils.check: OK");
