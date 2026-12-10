import type { Program, ProgramFormValues, ProgramPayload } from "../_types/social-assistance";

export const EMPTY_PROGRAM_FORM: ProgramFormValues = {
  nama: "",
  penyelenggara: "",
  deskripsi: "",
  isAktif: true,
};

export function toProgramFormValues(program: Program): ProgramFormValues {
  return {
    nama: program.nama ?? "",
    penyelenggara: program.penyelenggara ?? "",
    deskripsi: program.deskripsi ?? "",
    isAktif: program.isAktif,
  };
}

export function toProgramPayload(values: ProgramFormValues): ProgramPayload {
  return {
    nama: values.nama.trim(),
    penyelenggara: values.penyelenggara.trim() || null,
    deskripsi: values.deskripsi.trim() || null,
    isAktif: values.isAktif,
  };
}

export const validateProgramForm = (values: ProgramFormValues): string | null =>
  values.nama.trim() ? null : "Nama program wajib diisi.";
