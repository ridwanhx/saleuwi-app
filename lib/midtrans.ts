import { createHash, timingSafeEqual } from "node:crypto";

function getMidtransConfig() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) throw new Error("MIDTRANS_NOT_CONFIGURED");

  const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const baseUrl = isProd
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";

  return { serverKey, baseUrl };
}

export async function createMidtransQrisCharge(params: {
  orderId: string;
  grossAmount: number;
}) {
  const { serverKey, baseUrl } = getMidtransConfig();
  const auth = Buffer.from(`${serverKey}:`).toString("base64");

  const res = await fetch(`${baseUrl}/v2/charge`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      payment_type: "qris",
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
      },
      qris: { acquirer: "gopay" },
    }),
  });

  const data = (await res.json()) as {
    status_code?: string;
    status_message?: string;
    transaction_id?: string;
    order_id?: string;
    gross_amount?: string;
    transaction_status?: string;
    qr_string?: string;
    expiry_time?: string;
    actions?: Array<{ name: string; url: string }>;
  };

  if (!res.ok || (data.status_code !== "201" && data.status_code !== "200")) {
    throw new Error(`MIDTRANS_CHARGE_FAILED:${data.status_message ?? res.status}`);
  }

  const qrAction = data.actions?.find((a) => a.name === "generate-qr-code");

  return {
    transactionId: data.transaction_id ?? null,
    transactionStatus: data.transaction_status ?? "pending",
    qrString: data.qr_string ?? null,
    qrUrl: qrAction?.url ?? null,
    expiryTime: data.expiry_time
      ? new Date(data.expiry_time.replace(" ", "T") + "+07:00")
      : new Date(Date.now() + 15 * 60 * 1000),
    raw: data,
  };
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const { serverKey } = getMidtransConfig();
  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expectedHex = createHash("sha512").update(raw).digest("hex");

  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(params.signatureKey.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}