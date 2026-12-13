import { NextResponse } from "next/server";
import {
  handleMidtransWebhook,
  type MidtransWebhookPayload,
} from "@/services/finance/payment/handle-midtrans-webhook";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as MidtransWebhookPayload;
    if (!body?.order_id || !body?.signature_key || !body?.status_code) {
      return NextResponse.json(
        { status: false, message: "Payload webhook tidak lengkap" },
        { status: 400 }
      );
    }

    const result = await handleMidtransWebhook(body);
    return NextResponse.json({ status: true, data: result }, { status: 200 });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_MIDTRANS_SIGNATURE") {
      return NextResponse.json(
        { status: false, message: "Signature tidak valid" },
        { status: 403 }
      );
    }
    if (error instanceof Error && error.message === "PAYMENT_NOT_FOUND") {
      return NextResponse.json(
        { status: false, message: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    console.error("[POST /api/webhooks/midtrans]", error);
    return NextResponse.json(
      { status: false, message: "Gagal memproses webhook Midtrans" },
      { status: 500 }
    );
  }
}