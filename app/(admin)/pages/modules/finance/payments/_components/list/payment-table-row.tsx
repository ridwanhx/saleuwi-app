"use client";

import { cn } from "@/lib/utils";
import { BadgeCheck, Eye, QrCode, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { METHOD_LABEL } from "../../_constants/payment";
import type { Payment } from "../../_types/payment";
import {
  formatDate,
  formatPeriode,
  formatRt,
  formatRupiah,
  getKkTitle,
  getProofHref,
} from "../../_utils/payment-formatters";
import { PaymentStatusBadge } from "../shared/payment-status-badge";

const ACTION_BASE =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors";
const ACTION_DEFAULT = cn(ACTION_BASE, "hover:bg-muted hover:text-foreground");
const ACTION_SUCCESS = cn(ACTION_BASE, "hover:bg-success/10 hover:text-success");

const MAX_VISIBLE_ITEMS = 2;

type PaymentTableRowProps = {
  payment: Payment;
  canVerify: boolean;
  onVerify: (payment: Payment) => void;
  onPay: (payment: Payment) => void;
};

export function PaymentTableRow({ payment, canVerify, onVerify, onPay }: PaymentTableRowProps) {
  const { kartuKeluarga: kk, manual, midtrans, items } = payment;
  const title = getKkTitle(kk);
  const [now, setNow] = useState(() => Date.now());

  const expiryMs = midtrans?.expiryTime ? new Date(midtrans.expiryTime).getTime() : 0;
  const isExpired = expiryMs > 0 && expiryMs <= now;

  useEffect(() => {
    if (payment.status !== "PENDING" || !expiryMs || isExpired) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [payment.status, expiryMs, isExpired]);

  const isPendingManual = payment.status === "PENDING" && Boolean(manual);
  const isPendingMidtrans =
    payment.status === "PENDING" && Boolean(midtrans?.qrUrl) && !isExpired;
  const hiddenItems = items.length - MAX_VISIBLE_ITEMS;

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-blue-600 text-white">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{title}</p>
            <p className="text-xs text-muted-foreground">
              {kk.noKk} · {formatRt(kk)}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">
        <div className="flex flex-col gap-0.5 text-xs">
          {items.slice(0, MAX_VISIBLE_ITEMS).map((item) => (
            <span key={item.tagihanId}>
              {item.jenisIuran.nama} · {formatPeriode(item.periode)}
            </span>
          ))}
          {hiddenItems > 0 && <span className="text-muted-foreground">+{hiddenItems} tagihan lainnya</span>}
        </div>
      </td>

      <td className="px-4 py-3">
        <p className="text-xs font-medium">{METHOD_LABEL[payment.metode] ?? payment.metode}</p>
        {manual?.bankPengirim && <p className="text-xs text-muted-foreground">{manual.bankPengirim}</p>}
      </td>

      <td className="px-4 py-3 font-medium">{formatRupiah(payment.totalBayar)}</td>

      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(payment.createdAt)}</td>

      <td className="px-4 py-3">
        <PaymentStatusBadge status={payment.status} />
        {payment.status === "PENDING" && isExpired && (
          <p className="mt-1 text-xs text-destructive">Kedaluwarsa</p>
        )}
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/pages/modules/finance/payments/detail/${payment.id}`}
            title="Lihat detail pembayaran"
            aria-label={`Lihat detail pembayaran ${title}`}
            className={ACTION_DEFAULT}
          >
            <Eye className="h-4 w-4" />
          </Link>
          {isPendingMidtrans && (
            <button
              type="button"
              onClick={() => onPay(payment)}
              title="Lanjutkan pembayaran / Buka QR"
              aria-label={`Lanjutkan pembayaran ${title}`}
              className={ACTION_SUCCESS}
            >
              <QrCode className="h-4 w-4" />
            </button>
          )}
          {manual && (
            <a
              href={getProofHref(manual.berkasId)}
              target="_blank"
              rel="noopener noreferrer"
              title="Lihat bukti transfer"
              aria-label="Lihat bukti"
              className={ACTION_DEFAULT}
            >
              <Eye className="h-4 w-4" />
            </a>
          )}
          {canVerify && isPendingManual && (
            <button
              type="button"
              onClick={() => onVerify(payment)}
              title="Verifikasi pembayaran"
              aria-label={`Verifikasi pembayaran ${title}`}
              className={ACTION_SUCCESS}
            >
              <BadgeCheck className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}