import { NextResponse } from "next/server";
import { processFinanceOutboxEvents } from "@/services/finance/outbox-consumer";
import { expireOverdueMidtransPayments } from "@/services/finance/payment/expire-overdue-payments";

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const [outbox, expiredPayments] = await Promise.all([
    processFinanceOutboxEvents(),
    expireOverdueMidtransPayments(),
  ]);

  return NextResponse.json(
    { status: true, data: { outbox, expiredPayments } },
    { status: 200 }
  );
}