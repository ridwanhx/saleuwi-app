import { Prisma } from "@/app/generated/prisma/client";
import { mapDbError, requiredId, settingKey } from "../_lib";
import prisma from "@/lib/prisma";

export function upsertRtSetting(payload: {
  rtId: string;
  kunci: string;
  nilai: Prisma.InputJsonValue;
}) {
  const rtId = requiredId(payload.rtId, "RT_ID_REQUIRED");
  const kunci = settingKey(payload.kunci);

  return mapDbError(
    prisma.rtSetting.upsert({
      where: { rtId_kunci: { rtId, kunci } },
      create: { rtId, kunci, nilai: payload.nilai },
      update: { nilai: payload.nilai },
      select: { rtId: true, kunci: true, nilai: true, createdAt: true, updatedAt: true },
    }),
    { P2003: "RT_NOT_FOUND" }
  );
}