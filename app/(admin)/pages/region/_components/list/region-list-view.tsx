"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GradientCard } from "@/components/ui/gradient-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Building2, MapPin, Plus, RefreshCcw, Search } from "lucide-react";
import { useState } from "react";
import { UserFeedbackBanner } from "../../../user/_components/list/user-feedback-banner";
import { REGION_TABS, RW_FIELDS } from "../../_constants/region";
import { useRegions } from "../../_hooks/use-regions";
import { regionApi } from "../../_services/region-api";
import type { Rt, Rw } from "../../_types/region";
import { formatRt } from "../../_utils/region-form";
import { DeleteRegionModal } from "../modals/delete-region-modal";
import { RtFormModal } from "../modals/rt-form-modal";
import { RwFormModal } from "../modals/rw-form-modal";
import { RegionTable } from "./region-table";

type Tab = (typeof REGION_TABS)[number]["id"];

const muted = (text: string) => <span className="text-muted-foreground">{text || "-"}</span>;

/** Halaman manajemen wilayah: tab RW / RT, pencarian client-side, CRUD lewat modal. */
export function RegionListView() {
  const data = useRegions();
  const [tab, setTab] = useState<Tab>("rw");
  const [query, setQuery] = useState("");
  const [rwFilter, setRwFilter] = useState("ALL");

  // undefined = tertutup, null = mode tambah, objek = mode edit
  const [rwForm, setRwForm] = useState<Rw | null | undefined>(undefined);
  const [rtForm, setRtForm] = useState<Rt | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<{
    label: string;
    remove: () => ReturnType<typeof regionApi.removeRw>;
  } | null>(null);

  const q = query.trim().toLowerCase();
  const rwRows = data.rws.filter(
    (rw) => !q || RW_FIELDS.some(([key]) => rw[key].toLowerCase().includes(q)),
  );
  const rtRows = data.rts.filter(
    (rt) =>
      (rwFilter === "ALL" || rt.rwId === rwFilter) &&
      (!q || `${formatRt(rt.nomor)} ${rt.nama ?? ""}`.toLowerCase().includes(q)),
  );

  const switchTab = (next: Tab) => {
    setTab(next);
    setQuery("");
    setRwFilter("ALL");
  };

  const onSaved = (fallback: string) => (message?: string) => {
    data.refresh(message || fallback);
  };

  const confirmDelete = (message: string) => {
    data.refresh(message);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader
          title="Manajemen Wilayah"
          description="Kelola data RW dan RT sebagai dasar lingkup akses dan data warga."
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => data.refresh("Data wilayah berhasil diperbarui.")} disabled={data.loading}>
            <RefreshCcw className={cn("h-4 w-4", data.loading && "animate-spin")} />
            Refresh
          </Button>
          <Button
            onClick={() => (tab === "rw" ? setRwForm(null) : setRtForm(null))}
            disabled={tab === "rt" && data.rws.length === 0}
            title={tab === "rt" && data.rws.length === 0 ? "Tambahkan RW terlebih dahulu" : undefined}
          >
            <Plus className="h-4 w-4" />
            Tambah {tab.toUpperCase()}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <GradientCard title="Total RW" value={data.rws.length} icon={<Building2 className="h-4 w-4" />} variant="primary" />
        <GradientCard title="Total RT" value={data.rts.length} icon={<MapPin className="h-4 w-4" />} variant="success" />
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div role="tablist" className="inline-flex rounded-md border border-border p-0.5">
              {REGION_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => switchTab(t.id)}
                  className={cn(
                    "rounded px-4 py-1.5 text-sm font-medium transition-colors",
                    tab === t.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="md:w-72">
              <Input
                icon={<Search className="h-4 w-4" />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tab === "rw" ? "Cari kode, nama, kelurahan..." : "Cari nomor atau nama RT..."}
              />
            </div>

            {tab === "rt" && (
              <Select aria-label="Filter RW" value={rwFilter} onChange={(e) => setRwFilter(e.target.value)}>
                <option value="ALL">Semua RW</option>
                {data.rws.map((rw) => (
                  <option key={rw.id} value={rw.id}>
                    RW {rw.kode}
                  </option>
                ))}
              </Select>
            )}
          </div>
          <UserFeedbackBanner banner={data.banner} onDismiss={data.dismissBanner} />
        </CardContent>

        <CardContent className="p-0">
          {tab === "rw" ? (
            <RegionTable
              rows={rwRows}
              columns={["Kode", "Nama", "Kelurahan/Desa", "Kecamatan", "Kota/Kabupaten", "Provinsi", "Jumlah RT"]}
              loading={data.loading}
              hasActiveFilter={Boolean(q)}
              emptyText="Belum ada data RW."
              rowId={(rw) => rw.id}
              rowLabel={(rw) => `RW ${rw.kode}`}
              cells={(rw) => [
                <span key="k" className="font-mono text-xs font-medium">{rw.kode}</span>,
                rw.nama,
                rw.kelurahan,
                rw.kecamatan,
                rw.kotaKabupaten,
                rw.provinsi,
                rw._count?.rt ?? 0,
              ]}
              onEdit={setRwForm}
              onDelete={(rw) =>
                setDeleteTarget({ label: `RW ${rw.kode} – ${rw.nama}`, remove: () => regionApi.removeRw(rw.id) })
              }
            />
          ) : (
            <RegionTable
              rows={rtRows}
              columns={["Nomor RT", "Nama", "RW", "Jumlah KK"]}
              loading={data.loading}
              hasActiveFilter={Boolean(q) || rwFilter !== "ALL"}
              emptyText="Belum ada data RT."
              rowId={(rt) => rt.id}
              rowLabel={(rt) => formatRt(rt.nomor)}
              cells={(rt) => [
                <span key="n" className="font-medium">{formatRt(rt.nomor)}</span>,
                muted(rt.nama ?? ""),
                rt.rw ? `RW ${rt.rw.kode}` : muted(""),
                rt._count?.kartuKeluarga ?? 0,
              ]}
              onEdit={setRtForm}
              onDelete={(rt) =>
                setDeleteTarget({ label: formatRt(rt.nomor), remove: () => regionApi.removeRt(rt.id) })
              }
            />
          )}
        </CardContent>
      </Card>

      <RwFormModal
        open={rwForm !== undefined}
        rw={rwForm ?? null}
        onClose={() => setRwForm(undefined)}
        onSuccess={onSaved("Data RW berhasil disimpan.")}
      />
      <RtFormModal
        open={rtForm !== undefined}
        rt={rtForm ?? null}
        rws={data.rws}
        defaultRwId={rwFilter === "ALL" ? undefined : rwFilter}
        onClose={() => setRtForm(undefined)}
        onSuccess={onSaved("Data RT berhasil disimpan.")}
      />
      <DeleteRegionModal
        target={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onSuccess={confirmDelete}
      />
    </div>
  );
}
