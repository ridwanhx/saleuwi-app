"use client";

import { useEffect, useRef } from "react";

type SnapCallbacks = {
  onSuccess?: (result: unknown) => void;
  onPending?: (result: unknown) => void;
  onError?: (result: unknown) => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks?: SnapCallbacks) => void;
    };
  }
}

const SNAP_SCRIPT_ID = "midtrans-snap-script";
const isProduction = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
const SNAP_SCRIPT_URL = isProduction
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

export function useMidtransSnap() {
  const readyRef = useRef(false);

  useEffect(() => {
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
    if (!clientKey) return;

    const existing = document.getElementById(SNAP_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      readyRef.current = Boolean(window.snap);
      return;
    }

    const script = document.createElement("script");
    script.id = SNAP_SCRIPT_ID;
    script.src = SNAP_SCRIPT_URL;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;
    script.onload = () => {
      readyRef.current = true;
    };
    document.body.appendChild(script);
  }, []);

  const pay = (token: string, callbacks?: SnapCallbacks) => {
    if (!window.snap) {
      callbacks?.onError?.(new Error("Popup pembayaran belum siap, coba beberapa saat lagi."));
      return false;
    }
    window.snap.pay(token, callbacks);
    return true;
  };

  return { pay };
}