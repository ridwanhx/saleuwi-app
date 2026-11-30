import type { RegisterFormValues, RegisterPayload } from "../_types/auth";

const NIK_REGEX = /^\d{16}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_HP_REGEX = /^\+?\d{8,15}$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // batas bcrypt di server

/** @returns pesan error, atau null bila valid. Verifikasi sebenarnya tetap di server. */
export function validateLoginForm(identifier: string, password: string): string | null {
  if (!identifier.trim()) return "NIK, email, atau no. HP wajib diisi.";
  if (!password) return "Password wajib diisi.";
  return null;
}

export function validateRegisterForm(values: RegisterFormValues): string | null {
  if (!NIK_REGEX.test(values.nik.trim())) return "NIK harus 16 digit angka.";
  if (!values.tanggalLahir) return "Tanggal lahir wajib diisi.";

  const email = values.email.trim();
  if (email && !EMAIL_REGEX.test(email)) return "Format email tidak valid.";
  const noHp = values.noHp.trim();
  if (noHp && !NO_HP_REGEX.test(noHp)) return "Format no. HP tidak valid (8-15 digit, boleh diawali +).";

  if (
    values.password.length < PASSWORD_MIN_LENGTH ||
    new TextEncoder().encode(values.password).length > PASSWORD_MAX_BYTES
  ) {
    return "Password minimal 8 karakter dan maksimal 72 byte.";
  }
  if (values.password !== values.confirmPassword) return "Konfirmasi password tidak sama.";
  return null;
}

export function toRegisterPayload(values: RegisterFormValues): RegisterPayload {
  return {
    nik: values.nik.trim(),
    tanggalLahir: values.tanggalLahir,
    password: values.password, // tidak di-trim: spasi adalah bagian dari password
    email: values.email.trim() || null,
    noHp: values.noHp.trim() || null,
  };
}
