import { z } from "zod";

const emptyToNull = (val: unknown) => {
  if (typeof val === "string" && val.trim() === "") return null;
  return val;
};

export const loginSchema = z.object({
  identifier: z
    .string({ message: "NIK, email, atau nomor HP wajib diisi" })
    .trim()
    .min(1, "NIK, email, atau nomor HP wajib diisi")
    .max(255, "Identifier maksimal 255 karakter"),
  password: z
    .string({ message: "Password wajib diisi" })
    .min(1, "Password wajib diisi")
    .refine(
      (val) => Buffer.byteLength(val, "utf8") <= 72,
      "Password maksimal 72 byte"
    ),
});

export const registerSchema = z.object({
  nik: z
    .string({ message: "NIK wajib diisi" })
    .trim()
    .regex(/^\d{16}$/, "NIK harus terdiri dari 16 digit angka"),
  tanggalLahir: z
    .string({ message: "Tanggal lahir wajib diisi" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal lahir harus YYYY-MM-DD")
    .transform((val) => new Date(`${val}T00:00:00.000Z`))
    .refine((date) => !Number.isNaN(date.getTime()), "Tanggal lahir tidak valid")
    .refine((date) => date <= new Date(), "Tanggal lahir tidak boleh di masa depan"),
  password: z
    .string({ message: "Password wajib diisi" })
    .min(8, "Password minimal 8 karakter")
    .refine(
      (val) => Buffer.byteLength(val, "utf8") <= 72,
      "Password maksimal 72 byte"
    ),
  email: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .email("Format email tidak valid")
      .max(255, "Email maksimal 255 karakter")
      .nullable()
      .optional()
  ),
  noHp: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .regex(/^\+?\d{8,15}$/, "Format nomor HP tidak valid")
      .nullable()
      .optional()
  ),
});