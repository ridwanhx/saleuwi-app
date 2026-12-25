
export type PageMeta = { total: number; page: number; pageSize: number };

export type FeedbackBanner = {
  type: "success" | "error";
  text: string;
};

/* ---------- Program ---------- */

export type Program = {
  id: string;
  nama: string | null;
  penyelenggara: string | null;
  deskripsi: string | null;
  isAktif: boolean;
  /** Hanya ada pada response list. */
  _count?: { penerima: number };
};

/** Body request create/update ke /api/social-assistance/programs. */
export type ProgramPayload = {
  nama: string;
  penyelenggara: string | null;
  deskripsi: string | null;
  isAktif: boolean;
};

export type ProgramFormValues = {
  nama: string;
  penyelenggara: string;
  deskripsi: string;
  isAktif: boolean;
};


