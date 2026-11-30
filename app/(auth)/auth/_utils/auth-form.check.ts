// Self-check: npx tsx app/auth/_utils/auth-form.check.ts
import assert from "node:assert/strict";
import type { RegisterFormValues } from "../_types/auth";
import { toRegisterPayload, validateLoginForm, validateRegisterForm } from "./auth-form";
import { safeNextPath } from "./safe-redirect";

// ---- login
assert.equal(validateLoginForm("3215012345678901", "x"), null);
assert.match(validateLoginForm("  ", "x") ?? "", /wajib diisi/);
assert.match(validateLoginForm("a@b.co", "") ?? "", /Password/);
assert.equal(validateLoginForm("a@b.co", "  "), null); // spasi adalah password yang sah; server yang menilai

// ---- register
const ok: RegisterFormValues = {
  nik: "3215012345678901",
  tanggalLahir: "1990-05-01",
  email: "",
  noHp: "",
  password: "rahasia-123",
  confirmPassword: "rahasia-123",
};
assert.equal(validateRegisterForm(ok), null);
assert.match(validateRegisterForm({ ...ok, nik: "123" }) ?? "", /16 digit/);
assert.match(validateRegisterForm({ ...ok, nik: "3215O12345678901" }) ?? "", /16 digit/); // huruf O
assert.match(validateRegisterForm({ ...ok, tanggalLahir: "" }) ?? "", /Tanggal lahir/);
assert.match(validateRegisterForm({ ...ok, email: "bukan-email" }) ?? "", /email/);
assert.equal(validateRegisterForm({ ...ok, email: "budi@mail.com", noHp: "081234567890" }), null);
assert.match(validateRegisterForm({ ...ok, noHp: "abc" }) ?? "", /no\. HP/);
assert.match(validateRegisterForm({ ...ok, password: "pendek", confirmPassword: "pendek" }) ?? "", /minimal 8/);
const long = "é".repeat(40); // 40 karakter tetapi 80 byte
assert.match(validateRegisterForm({ ...ok, password: long, confirmPassword: long }) ?? "", /72 byte/);
assert.match(validateRegisterForm({ ...ok, confirmPassword: "rahasia-124" }) ?? "", /tidak sama/);

// ---- payload
assert.deepEqual(
  toRegisterPayload({ ...ok, nik: " 3215012345678901 ", email: "  ", noHp: " 0812 ", password: " sandi 123 ", confirmPassword: " sandi 123 " }),
  { nik: "3215012345678901", tanggalLahir: "1990-05-01", password: " sandi 123 ", email: null, noHp: "0812" },
);

// ---- ?next= (cegah open redirect)
const FB = "/dashboard";
assert.equal(safeNextPath("/pages/modules/population/resident", FB), "/pages/modules/population/resident");
assert.equal(safeNextPath("/pages/user?page=2&q=budi#x", FB), "/pages/user?page=2&q=budi#x");
assert.equal(safeNextPath("/", FB), "/");
for (const bad of [
  undefined, "", "pages/user", "https://evil.com", "http://evil.com/x", "//evil.com", "///evil.com",
  "/\\evil.com", "/\\/evil.com", "javascript:alert(1)", "/ok\r\nSet-Cookie: a=b", "/a\tb", "\u0000/x",
  "/auth/login", "/auth", "/auth/register?x=1", "/api/resident", "/api", "/auth?next=/x",
]) {
  assert.equal(safeNextPath(bad, FB), FB, `harus ditolak: ${JSON.stringify(bad)}`);
}
assert.equal(safeNextPath(["/pages/user", "/x"], FB), FB); // ?next=a&next=b
assert.equal(safeNextPath("/authors/1", FB), "/authors/1"); // hanya "/auth" persis / "/auth/..." yang ditolak
assert.equal(safeNextPath("/%2F%2Fevil.com", FB), "/%2F%2Fevil.com"); // tetap path internal di browser

console.log("auth-form.check: OK");
