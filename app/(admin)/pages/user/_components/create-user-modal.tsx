"use client";

import { Button, Input } from "@/components/ui";
import { Modal } from "@/components/ui/modal";
import { useState } from "react";

interface CreateUserModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateUserModal({ open, onClose, onSuccess }: CreateUserModalProps) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleClose = () => {
        setErrorMessage(null);
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        // reset event
        e.preventDefault();
        setSubmitting(true);
        setErrorMessage(null);

        try {
            const res = await fetch("/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim() || null,
                    email: email.trim(),
                }),
            });

            const result = await res.json();

            if (!res.ok || !result.status) {
                // tangkap pesan error dari API
                setErrorMessage(result.message || "Gagal membuat user");
                return;
            }

            // reset form & refresh data tabel
            setName("");
            setEmail("");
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
            description="Fill in the details below to add a new user to the system."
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
                        { submitting ? "Saving..." : "Save" }
                    </Button>
                </>
            }
        >
            <form
                id="create-user-form"
                className="space-y-4"
                onSubmit={handleSubmit}
            >
                {/* show error message */}
                {errorMessage && (
                    <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                        { errorMessage }
                    </div>
                ) }
                <div className="space-y-1.5">
                    <label htmlFor="name" className="text-sm font-medium">
                        Name
                    </label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="Nama Lengkap"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>
                <div className="space-y-1.5">
                    <label htmlFor="email" className="text-sm font-medium">
                        Email
                    </label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
            </form>
        </Modal>
    );
}