export type RegisterFormValues = {
  nik: string;
  tanggalLahir: string;
  email: string;
  noHp: string;
  password: string;
  confirmPassword: string;
};

/** Body POST /api/auth/register. */
export type RegisterPayload = {
  nik: string;
  tanggalLahir: string;
  password: string;
  email: string | null;
  noHp: string | null;
};

export type LoginPayload = {
  identifier: string;
  password: string;
};
