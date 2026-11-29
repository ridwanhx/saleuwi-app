import type { retrieveWargaById } from "@/services/resident.service";

export type ResidentDetail = Awaited<ReturnType<typeof retrieveWargaById>>;

export type HistoryRow = {
  id: string;
  date: string;
  change: string;
  note: string;
  destination: string;
};
