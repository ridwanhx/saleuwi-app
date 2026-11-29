import { requireSessionUser } from "@/lib/session";

// ID user yang sedang login, dicatat sebagai pencatat riwayat status warga.
export async function getActorId(): Promise<string> {
  return (await requireSessionUser()).id;
}
