import { NextResponse } from "next/server";
import { processFinanceOutboxEvents } from "@/services/finance/outbox-consumer";

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const result = await processFinanceOutboxEvents();
  return NextResponse.json({ status: true, data: result }, { status: 200 });
}