import { createHash, timingSafeEqual } from "node:crypto";

function getMidtransConfig() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) throw new Error("MIDTRANS_NOT_CONFIGURED");

  const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const baseUrl = isProd
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";
  const snapBaseUrl = isProd
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";

  return { serverKey, baseUrl, snapBaseUrl };
}

export async function createMidtransQrisCharge(params: {
  orderId: string;
  grossAmount: number;
}) {
  const { serverKey, snapBaseUrl } = getMidtransConfig();
  const auth = Buffer.from(`${serverKey}:`).toString("base64");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");

  const res = await fetch(`${snapBaseUrl}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
      },
      enabled_payments: ["other_qris", "gopay"],
      ...(appUrl
        ? {
            callbacks: {
              finish: `${appUrl}/pages/modules/finance/payments`,
            },
          }
        : {}),
    }),
  });

  const data = (await res.json()) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token || !data.redirect_url) {
    console.error("[Midtrans Snap Failed]", { snapBaseUrl, httpStatus: res.status, data });
    throw new Error(
      `MIDTRANS_CHARGE_FAILED:${data.error_messages?.join(", ") ?? res.status}`,
    );
  }

  return {
    transactionId: null,
    transactionStatus: "pending",
    qrString: null,
    qrUrl: data.redirect_url,
    snapToken: data.token,
    expiryTime: new Date(Date.now() + 15 * 60 * 1000),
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
  const secretKey = process.env.MIDTRANS_SECRET_KEY?.trim() || serverKey;

  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${secretKey}`;
  const expectedHex = createHash("sha512").update(raw).digest("hex");

  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(params.signatureKey.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
}): string {
  const { serverKey } = getMidtransConfig();
  const secretKey = process.env.MIDTRANS_SECRET_KEY?.trim() || serverKey;

  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${secretKey}`;
  return createHash("sha512").update(raw).digest("hex");
}

export type MidtransStatusResponse = {
  status_code?: string;
  status_message?: string;
  order_id?: string;
  gross_amount?: string;
  transaction_status?: string;
  fraud_status?: string;
  transaction_id?: string;
  settlement_time?: string;
};

export async function checkMidtransStatus(
  orderId: string,
): Promise<MidtransStatusResponse> {
  const { serverKey, baseUrl } = getMidtransConfig();
  const auth = Buffer.from(`${serverKey}:`).toString("base64");

  const res = await fetch(
    `${baseUrl}/v2/${encodeURIComponent(orderId)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      cache: "no-store",
    },
  );

  const data = (await res.json().catch(() => ({}))) as MidtransStatusResponse;

  if (res.status === 401 || res.status === 403) {
    console.error("[Midtrans Status Check Forbidden]", {
      baseUrl,
      orderId,
      httpStatus: res.status,
      data,
    });
    throw new Error("MIDTRANS_STATUS_FORBIDDEN");
  }

  if (!res.ok && res.status !== 404) {
    console.error("[Midtrans Status Check Failed]", {
      baseUrl,
      orderId,
      httpStatus: res.status,
      data,
    });
    throw new Error(
      `MIDTRANS_STATUS_FAILED:${data.status_message ?? res.status}`,
    );
  }

  return data;
}