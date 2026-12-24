"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Loader2, Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cashBookApi } from "../../_services/cash-book-api";
import type { Arah, Category } from "../../_types/cash-book";

type CategoryComboboxProps = {
  rtId: string;
  arah: Arah;
  categories: Category[];
  value: string;
  disabled?: boolean;
  onChange: (categoryId: string) => void;
  onCategoryCreated: (category: Category) => void;
  onError?: (message: string) => void;
};

export function CategoryCombobox({
  rtId,
  arah,
  categories,
  value,
  disabled,
  onChange,
  onCategoryCreated,
  onError,
}: CategoryComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = categories.find((c) => c.id === value) ?? null;
  const keyword = search.trim();
  const lower = keyword.toLowerCase();

  const filtered = categories.filter((c) => c.nama.toLowerCase().includes(lower));
  const exactExists =
    Boolean(keyword) &&
    categories.some((c) => c.nama.toLowerCase() === lower);
  const canCreate = keyword.length >= 2 && !exactExists;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleSelect = (id: string) => {
    onChange(id);
    setSearch("");
    setOpen(false);
  };

  const handleCreate = async () => {
    if (!canCreate || creating) return;
    setCreating(true);
    try {
      const result = await cashBookApi.createCategory({ rtId, nama: keyword, arah });
      if (result.ok && result.data) {
        onCategoryCreated(result.data);
        onChange(result.data.id);
        setSearch("");
        setOpen(false);
      } else {
        onError?.(result.message || "Gagal menambahkan kategori baru.");
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name="kategoriId" value={value} />

      <button
        type="button"
        disabled={disabled || creating}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60",
          !selected && "text-muted-foreground",
        )}
      >
        <span className="truncate">{selected ? selected.nama : "Pilih kategori"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover text-popover-foreground shadow-md bg-white">
          <div className="border-b border-border p-2">
            <Input
              icon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari atau buat kategori..."
              autoFocus
            />
          </div>

          <ul className="max-h-52 overflow-y-auto p-1 text-sm">
            {filtered.map((c) => {
              const isSelected = c.id === value;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(c.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left hover:bg-muted",
                      isSelected && "bg-muted/70 font-medium",
                    )}
                  >
                    <span className="truncate">{c.nama}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </button>
                </li>
              );
            })}

            {filtered.length === 0 && !canCreate && (
              <li className="px-2.5 py-3 text-center text-xs text-muted-foreground">
                Kategori tidak ditemukan. Ketik minimal 2 karakter untuk membuat baru.
              </li>
            )}
          </ul>

          {canCreate && (
            <div className="border-t border-border p-1">
              <button
                type="button"
                onClick={handleCreate}
                disabled={creating}
                className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 py-2 text-left text-sm font-medium text-primary hover:bg-primary/10 disabled:opacity-60"
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 shrink-0" />
                )}
                <span className="truncate">
                  {creating ? "Menyimpan..." : `Tambah "${keyword}"`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}