"use client";

import { Button } from "@/components/ui/button";
import { ExternalLink, QrCode } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useMidtransSnap } from "../../_hooks/use-midtrans-snap";
import { paymentApi } from "../../_services/payment-api";
import type { QrisResult as QrisResultData } from "../../_types/payment";
import { formatDate, formatRupiah } from "../../_utils/payment-formatters";
import Link from "next/link";

const POLL_INTERVAL_MS = 5000;
const FINAL_STATUSES = new Set(["BERHASIL", "GAGAL", "KEDALUWARSA", "DIBATALKAN"]);

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function QrisResult({
  qris,
  onStatusChange,
}: {
  qris: QrisResultData;
  onStatusChange?: (status: string) => void;
}) {
  const { pay } = useMidtransSnap();
  const { midtrans } = qris;
  const expiryMs = midtrans?.expiryTime ? new Date(midtrans.expiryTime).getTime() : 0;

  const [status, setStatus] = useState<string>("PENDING");
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    expiryMs ? Math.max(0, expiryMs - Date.now()) : 0,
  );

  const isExpiredByClock = expiryMs > 0 && remainingMs <= 0 && status === "PENDING";
  const isSettled = status === "BERHASIL";
  const isFailed =
    status === "GAGAL" ||
    status === "KEDALUWARSA" ||
    status === "DIBATALKAN" ||
    isExpiredByClock;

  const isSnapUrl = Boolean(midtrans?.qrUrl && midtrans.qrUrl.includes("/snap/"));
  const snapToken = isSnapUrl
    ? midtrans?.qrUrl?.split("/").filter(Boolean).pop() ?? null
    : null;

  // Countdown timer setiap 1 detik selama status masih PENDING
  useEffect(() => {
    if (!expiryMs || FINAL_STATUSES.has(status)) return;

    const timer = window.setInterval(() => {
      const next = Math.max(0, expiryMs - Date.now());
      setRemainingMs(next);
      if (next <= 0) window.clearInterval(timer);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiryMs, status]);

  // Polling status otomatis setiap 5 detik sampai status final atau kedaluwarsa
  useEffect(() => {
    if (FINAL_STATUSES.has(status) || isExpiredByClock) return;

    let cancelled = false;
    const poll = async () => {
      const res = await paymentApi.getById(qris.id);
      if (cancelled || !res.ok || !res.data) return;
      if (res.data.status !== status) {
        setStatus(res.data.status);
        onStatusChange?.(res.data.status);
      }
    };

    const interval = window.setInterval(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [qris.id, status, isExpiredByClock, onStatusChange]);

  const handleOpenSnap = () => {
    if (!midtrans?.qrUrl) return;
    if (snapToken) {
      const opened = pay(snapToken, {
        onSuccess: () => {
          setStatus("BERHASIL");
          onStatusChange?.("BERHASIL");
        },
        onError: () => {
          setStatus("GAGAL");
          onStatusChange?.("GAGAL");
        },
      });
      if (opened) return;
    }
    window.open(midtrans.qrUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-4 text-center">
      {isSettled ? (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          Pembayaran berhasil diterima. Tagihan Anda sudah lunas.
        </div>
      ) : isFailed ? (
        <div
          role="alert"
          className="rounded-md bg-destructive/15 p-4 text-sm text-destructive"
        >
          {isExpiredByClock || status === "KEDALUWARSA"
            ? "QRIS telah kedaluwarsa. Tutup dialog ini dan buat transaksi QRIS baru untuk membayar."
            : "Transaksi QRIS gagal atau dibatalkan. Silakan buat transaksi baru."}
        </div>
      ) : isSnapUrl && midtrans?.qrUrl ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-muted/30 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <QrCode className="h-6 w-6" />
          </div>
          <p className="text-sm text-muted-foreground">
            Klik tombol di bawah untuk menampilkan QRIS dan menyelesaikan pembayaran.
          </p>
          <Button type="button" onClick={handleOpenSnap}>
            Buka QRIS &amp; Bayar Sekarang
          </Button>
          <Link
            href={midtrans.qrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
          >
            Buka di tab baru
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      ) : midtrans?.qrUrl ? (
        <Image
          src={midtrans.qrUrl}
          alt="QRIS pembayaran iuran"
          width={224}
          height={224}
          unoptimized
          className="mx-auto h-56 w-56 rounded-lg border border-border bg-white p-2"
        />
      ) : (
        <p className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          QR belum tersedia. Tutup dialog ini lalu muat ulang data pembayaran.
        </p>
      )}

      <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
        <p className="text-lg font-semibold">{formatRupiah(qris.totalBayar)}</p>
        {midtrans && (
          <>
            <p className="text-xs text-muted-foreground">Order ID: {midtrans.orderId}</p>
            {!isSettled && (
              <p
                className={`text-xs font-medium ${
                  isExpiredByClock || remainingMs < 2 * 60 * 1000
                    ? "text-destructive"
                    : "text-foreground"
                }`}
              >
                Sisa waktu: {formatCountdown(remainingMs)}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Berlaku hingga {formatDate(midtrans.expiryTime)}
            </p>
          </>
        )}
      </div>

      {!isSettled && !isFailed && (
        <p className="text-xs text-muted-foreground">
          Scan dengan aplikasi e-wallet atau mobile banking. Status pembayaran diperbarui otomatis
          setiap 5 detik.
        </p>
      )}
    </div>
  );
}