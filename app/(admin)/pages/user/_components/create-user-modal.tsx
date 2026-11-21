"use client";

import { Button, Input } from "@/components/ui";
import { Modal } from "@/components/ui/modal";
import { useState } from "react";

interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type StatusUser = "AKTIF" | "NONAKTIF" | "TERKUNCI";

export function CreateUserModal({ open, onClose, onSuccess }: CreateUserModalProps) {
  const [nik, setNik] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [status, setStatus] = useState<StatusUser>("AKTIF");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setNik("");
    setEmail("");
    setNoHp("");
    setStatus("AKTIF");
    setErrorMessage(null);
  };

  const handleClose = () => {
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    // Validasi ringan di client sebelum kirim ke API
    if (!nik.trim() && !email.trim() && !noHp.trim()) {
      setErrorMessage("Minimal salah satu dari NIK, Email, atau No. HP wajib diisi.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nik: nik.trim() || null,
          email: email.trim() || null,
          noHp: noHp.trim() || null,
          status,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.status) {
        setErrorMessage(result.message || "Gagal membuat user");
        return;
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Gagal menambah user: ", error);
      setErrorMessage("Terjadi kesalahan jaringan. Silahkan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Create New User"
      description="Isi minimal salah satu identitas (NIK, Email, atau No. HP) untuk menambahkan user baru."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="create-user-form"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save"}
          </Button>
        </>
      }
    >
      <form
        id="create-user-form"
        className="space-y-4"
        onSubmit={handleSubmit}
      >
        {errorMessage && (
          <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="nik" className="text-sm font-medium">
            NIK
          </label>
          <Input
            id="nik"
            type="text"
            inputMode="numeric"
            maxLength={20}
            placeholder="Masukkan NIK"
            value={nik}
            onChange={(e) => setNik(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="noHp" className="text-sm font-medium">
            No. HP (WhatsApp)
          </label>
          <Input
            id="noHp"
            type="tel"
            maxLength={16}
            placeholder="Masukkan Nomor HP"
            value={noHp}
            onChange={(e) => setNoHp(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="Masukkan Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="status" className="text-sm font-medium">
            Status Akun
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusUser)}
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
