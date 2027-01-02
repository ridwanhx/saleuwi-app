import { checkMidtransStatus, createMidtransSignature } from "@/lib/midtrans";
import prisma from "@/lib/prisma";
import { normalizeUuid } from "../_lib";
import { handleMidtransWebhook } from "./handle-midtrans-webhook";

export async function syncMidtransPayment(paymentIdRaw: string) {
  const paymentId = normalizeUuid(paymentIdRaw, "PAYMENT_ID_REQUIRED");

  const payment = await prisma.pembayaran.findFirst({
    where: {
      id: paymentId,
      kartuKeluarga: { deletedAt: null },
    },
    select: {
      id: true,
      status: true,
      midtrans: { select: { orderId: true } },
    },
  });

  if (!payment) throw new Error("PAYMENT_NOT_FOUND");
  if (!payment.midtrans?.orderId) throw new Error("NOT_MIDTRANS_PAYMENT");

  const orderId = payment.midtrans.orderId;
  const remote = await checkMidtransStatus(orderId);

  if (
    !remote.transaction_status ||
    remote.status_code === "404" ||
    remote.transaction_status === "pending"
  ) {
    return {
      orderId,
      synced: false,
      outcome: "BELUM_BERUBAH" as const,
      transactionStatus: remote.transaction_status ?? "not_found",
      statusMessage:
        remote.status_message ?? "Transaksi masih menunggu pembayaran di Midtrans.",
    };
  }

  const statusCode = remote.status_code ?? "200";
  const grossAmount = remote.gross_amount ?? "0.00";
  const signatureKey = createMidtransSignature({
    orderId,
    statusCode,
    grossAmount,
  });

  const result = await handleMidtransWebhook({
    order_id: remote.order_id ?? orderId,
    status_code: statusCode,
    gross_amount: grossAmount,
    signature_key: signatureKey,
    transaction_status: remote.transaction_status,
    fraud_status: remote.fraud_status,
    transaction_id: remote.transaction_id,
    settlement_time: remote.settlement_time,
  });

  return {
    orderId,
    synced: result.outcome === "DIPROSES",
    outcome: result.outcome,
    transactionStatus: remote.transaction_status,
  };
}