import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateTagihanBulanan } from "@/services/finance/billing/generate-monthly-bills";

function currentPeriodeJakarta(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  return `${year}-${month}`;
}

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as { periode?: string };
  const periode =
    body?.periode && /^\d{4}-\d{2}$/.test(body.periode)
      ? body.periode
      : currentPeriodeJakarta();

  const rtList = await prisma.rt.findMany({
    select: { id: true, nomor: true, rwId: true },
    orderBy: [{ rwId: "asc" }, { nomor: "asc" }],
  });

  const results: Array<{
    rtId: string;
    nomor: number;
    eligible?: number;
    createdCount?: number;
    error?: string;
  }> = [];

  let totalEligible = 0;
  let totalCreated = 0;

  for (const rt of rtList) {
    try {
      const res = await generateTagihanBulanan(
        { rtId: rt.id, periode },
        {
          actorId: null,
          actorRole: "SYSTEM_CRON",
          ipAddress: null,
          userAgent: null,
        }
      );

      totalEligible += res.eligible;
      totalCreated += res.createdCount;
      results.push({
        rtId: rt.id,
        nomor: rt.nomor,
        eligible: res.eligible,
        createdCount: res.createdCount,
      });
    } catch (error) {
      results.push({
        rtId: rt.id,
        nomor: rt.nomor,
        error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
      });
    }
  }

  return NextResponse.json(
    {
      status: true,
      data: {
        periode,
        totalRt: rtList.length,
        totalEligible,
        totalCreated,
        results,
      },
    },
    { status: 200 }
  );
}