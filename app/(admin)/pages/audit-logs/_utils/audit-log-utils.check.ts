import assert from "node:assert/strict";
import { endOfDayISO, formatJson, formatWilayah, startOfDayISO } from "./audit-log-formatters";

assert.equal(startOfDayISO(""), "");
assert.equal(endOfDayISO(""), "");
assert.ok(endOfDayISO("2026-12-07") > startOfDayISO("2026-12-07"));
assert.ok(endOfDayISO("2026-12-07") < startOfDayISO("2026-12-08"));

const rw = { id: "1", kode: "05", nama: "RW 05" };
const rt = { id: "2", nomor: 3, nama: null };
assert.equal(formatWilayah({ rw, rt }), "RW 05 / RT 03");
assert.equal(formatWilayah({ rw, rt: null }), "RW 05");
assert.equal(formatWilayah({ rw: null, rt: null }), "-");

assert.equal(formatJson(null), "-");
assert.equal(formatJson({ a: 1 }), '{\n  "a": 1\n}');
