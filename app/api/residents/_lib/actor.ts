// Titik integrasi sesi: kembalikan ID user yang sedang login (dicatat sebagai pencatat riwayat status warga).
export async function getActorId(): Promise<string> {
  throw new Error("UNAUTHENTICATED");
}
