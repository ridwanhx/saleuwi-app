export function AdminLayoutSkeleton() {
  return (
    <div
      className="flex h-screen overflow-hidden bg-background"
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      {/* Skeleton Sidebar (desktop) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card p-4 lg:flex">
        {/* Logo / Brand */}
        <div className="mb-6 flex items-center gap-3 px-2">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-muted" />
          <div className="h-5 w-28 animate-pulse rounded bg-muted" />
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          <div className="h-3 w-16 animate-pulse rounded bg-muted/70 px-2" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg px-2 py-2">
              <div className="h-4 w-4 animate-pulse rounded bg-muted" />
              <div
                className="h-4 animate-pulse rounded bg-muted"
                style={{ width: `${60 + ((i * 13) % 30)}%` }}
              />
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2">
          <div className="h-3 w-20 animate-pulse rounded bg-muted/70 px-2" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg px-2 py-2">
              <div className="h-4 w-4 animate-pulse rounded bg-muted" />
              <div
                className="h-4 animate-pulse rounded bg-muted"
                style={{ width: `${55 + ((i * 17) % 30)}%` }}
              />
            </div>
          ))}
        </div>
      </aside>

      {/* Kolom Kanan: Header + Konten */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Skeleton Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 animate-pulse rounded-md bg-muted lg:hidden" />
            <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
            <div className="hidden h-8 w-28 animate-pulse rounded-full bg-muted sm:block" />
          </div>
        </header>

        {/* Skeleton Main Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="space-y-6">
            {/* Judul halaman + tombol aksi */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="h-7 w-48 animate-pulse rounded-md bg-muted" />
                <div className="h-4 w-72 animate-pulse rounded bg-muted/70" />
              </div>
              <div className="h-9 w-32 animate-pulse rounded-md bg-muted" />
            </div>

            {/* Kartu ringkasan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border bg-card p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-8 w-8 animate-pulse rounded-lg bg-muted" />
                  </div>
                  <div className="h-7 w-20 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-32 animate-pulse rounded bg-muted/70" />
                </div>
              ))}
            </div>

            {/* Area tabel / konten utama */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-9 w-64 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-24 animate-pulse rounded-md bg-muted" />
              </div>
              <div className="space-y-3 pt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-11 w-full animate-pulse rounded-md bg-muted/60"
                  />
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}