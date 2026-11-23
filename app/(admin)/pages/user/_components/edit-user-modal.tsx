"use client";

import { Button, Input } from "@/components/ui";
import { Modal } from "@/components/ui/modal";
import { useEffect, useState } from "react";
import type { User } from "../_types/user";

interface EditUserModalProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: (updatedUser: User) => void;
}

type StatusUser = "AKTIF" | "NONAKTIF" | "TERKUNCI";

function normalizeEditableStatus(status: string): StatusUser {
  const upper = status.toUpperCase();
  if (upper === "NONAKTIF" || upper === "TERKUNCI") {
    return upper;
  }
  return "AKTIF";
}

export function EditUserModal({
  open,
  user,
  onClose,
  onSuccess,
}: EditUserModalProps) {
  const [nik, setNik] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [status, setStatus] = useState<StatusUser>("AKTIF");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open && user) {
      setNik(user.nik ?? "");
      setEmail(user.email ?? "");
      setNoHp(user.noHp ?? "");
      setStatus(normalizeEditableStatus(user.status));
      setErrorMessage(null);
    }
  }, [open, user]);

  const handleClose = () => {
    if (submitting) return;
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    setErrorMessage(null);

    const trimmedNik = nik.trim();
    const trimmedEmail = email.trim();
    const trimmedNoHp = noHp.trim();

    if (!trimmedNik && !trimmedEmail && !trimmedNoHp) {
      setErrorMessage(
        "Minimal salah satu dari NIK, Email, atau No. HP wajib diisi."
      );
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`/api/users/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nik: trimmedNik || null,
          email: trimmedEmail || null,
          noHp: trimmedNoHp || null,
          status,
        }),
      });

      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.status) {
        setErrorMessage(result?.message || "Gagal memperbarui data user.");
        return;
      }

      const mergedUser: User = {
        ...user,
        ...(result.data ?? {}),
        nik: result.data?.nik ?? (trimmedNik || null),
        email: result.data?.email ?? (trimmedEmail || null),
        noHp: result.data?.noHp ?? (trimmedNoHp || null),
        status: result.data?.status ?? status,
      };

      onSuccess(mergedUser);
      onClose();
    } catch (error) {
      console.error("Gagal memperbarui user:", error);
      setErrorMessage("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit User"
      description="Perbarui identitas akun atau status user. Minimal satu identitas (NIK, Email, atau No. HP) harus terisi."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={submitting}
          >
            Batal
          </Button>

          <Button type="submit" form="edit-user-form" disabled={submitting}>
            {submitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </>
      }
    >
      <form id="edit-user-form" className="space-y-4" onSubmit={handleSubmit}>
        {errorMessage && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="edit-nik" className="text-sm font-medium">
            NIK
          </label>
          <Input
            id="edit-nik"
            type="text"
            inputMode="numeric"
            maxLength={20}
            placeholder="Masukkan NIK (16 digit)"
            value={nik}
            onChange={(e) => setNik(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-noHp" className="text-sm font-medium">
            No. HP (WhatsApp)
          </label>
          <Input
            id="edit-noHp"
            type="tel"
            maxLength={16}
            placeholder="Masukkan Nomor HP"
            value={noHp}
            onChange={(e) => setNoHp(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="edit-email"
            type="email"
            placeholder="Masukkan Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-status" className="text-sm font-medium">
            Status Akun
          </label>
          <select
            id="edit-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusUser)}
            disabled={submitting}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="AKTIF">AKTIF</option>
            <option value="NONAKTIF">NONAKTIF</option>
            <option value="TERKUNCI">TERKUNCI</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}