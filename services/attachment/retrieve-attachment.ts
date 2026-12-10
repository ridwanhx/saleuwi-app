import prisma from "@/lib/prisma";
import { readFromStorage } from "@/lib/storage";
import { normalizeAttachmentId } from "./_lib";

export async function retrieveAttachmentFile(id: string) {
  const attachmentId = normalizeAttachmentId(id);

  const berkas = await prisma.berkas.findUnique({
    where: { id: attachmentId },
    select: {
      id: true,
      storageKey: true,
      namaAsli: true,
      mimeType: true,
    },
  });
  if (!berkas) throw new Error("ATTACHMENT_NOT_FOUND");

  const buffer = await readFromStorage(berkas.storageKey);
  return {
    id: berkas.id,
    namaAsli: berkas.namaAsli,
    mimeType: berkas.mimeType,
    buffer,
  };
}