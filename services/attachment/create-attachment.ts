import type { AuditContext } from "@/lib/audit-context";
import prisma from "@/lib/prisma";
import { deleteFromStorage, saveToStorage } from "@/lib/storage";
import { recordAuditLog } from "@/services/audit.service";
import {
  ALLOWED_ATTACHMENT_MIMES,
  buildStorageKey,
  MAX_ATTACHMENT_BYTES,
  sanitizeOriginalName,
  sha256Hex,
} from "./_lib";

export async function createAttachment(
  payload: {
    fileName: string;
    mimeType: string;
    buffer: Buffer;
    uploadedBy: string;
  },
  auditContext?: AuditContext
) {
  if (!ALLOWED_ATTACHMENT_MIMES.has(payload.mimeType)) {
    throw new Error("UNSUPPORTED_FILE_TYPE");
  }
  if (payload.buffer.length === 0) {
    throw new Error("EMPTY_FILE");
  }
  if (payload.buffer.length > MAX_ATTACHMENT_BYTES) {
    throw new Error("FILE_TOO_LARGE");
  }

  const namaAsli = sanitizeOriginalName(payload.fileName);
  const storageKey = buildStorageKey(payload.mimeType);
  const checksumSha256 = sha256Hex(payload.buffer);
  const ukuranBytes = BigInt(payload.buffer.length);

  await saveToStorage(storageKey, payload.buffer);

  try {
    return await prisma.$transaction(async (tx) => {
      const created = await tx.berkas.create({
        data: {
          storageKey,
          namaAsli,
          mimeType: payload.mimeType,
          ukuranBytes,
          checksumSha256,
          diunggahOleh: payload.uploadedBy,
        },
        select: {
          id: true,
          namaAsli: true,
          mimeType: true,
          ukuranBytes: true,
          createdAt: true,
        },
      });

      await recordAuditLog(tx, {
        actorId: auditContext?.actorId ?? payload.uploadedBy,
        actorRole: auditContext?.actorRole ?? null,
        aksi: "ATTACHMENT_UPLOADED",
        entitas: "berkas",
        entitasId: created.id,
        ringkasan: `Mengunggah berkas ${created.namaAsli}`,
        dataBaru: {
          namaAsli: created.namaAsli,
          mimeType: created.mimeType,
          ukuranBytes: Number(created.ukuranBytes),
        },
        ipAddress: auditContext?.ipAddress ?? null,
        userAgent: auditContext?.userAgent ?? null,
      });

      return {
        id: created.id,
        namaAsli: created.namaAsli,
        mimeType: created.mimeType,
        ukuranBytes: Number(created.ukuranBytes),
        createdAt: created.createdAt,
      };
    });
  } catch (err) {
    await deleteFromStorage(storageKey);
    throw err;
  }
}