import type { retrieveWargaById } from "@/services/resident/retrieve-warga-by-id";

export type ResidentDetail = Awaited<ReturnType<typeof retrieveWargaById>>;

export type HistoryRow = {
  id: string;
  date: string;
  change: string;
  note: string;
  destination: string;
};
