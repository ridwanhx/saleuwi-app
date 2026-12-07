import { NextResponse } from "next/server";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import { retrieveAuditLogs } from "@/services/audit.service";
import { parseOptionalDate, parseOptionalUuid } from "./_lib";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("audit:read");
    const scope = getScopeFilters(user, matchedRoles);

    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const pageSize = Number(searchParams.get("pageSize") ?? "20") || 20;

    const aksi = searchParams.get("aksi")?.trim() || undefined;
    const entitas = searchParams.get("entitas")?.trim() || undefined;
    const search = searchParams.get("search")?.trim() || undefined;
    const actorId = parseOptionalUuid(searchParams.get("actorId"), "INVALID_ACTOR_ID");
    const rtId = parseOptionalUuid(searchParams.get("rtId"), "INVALID_RT_ID");
    const dateFrom = parseOptionalDate(searchParams.get("dateFrom"), "INVALID_DATE_FROM");
    const dateTo = parseOptionalDate(searchParams.get("dateTo"), "INVALID_DATE_TO");

    const result = await retrieveAuditLogs({
      scope: {
        rwIds: scope.rwIds,
        rtIds: scope.rtIds,
      },
      page,
      pageSize,
      aksi,
      entitas,
      actorId,
      rtId,
      dateFrom,
      dateTo,
      search,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Data log aktivitas berhasil diambil",
        data: result.data,
        meta: result.meta,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json(
          { status: false, message: "Silakan login terlebih dahulu" },
          { status: 401 }
        );
      }
      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { status: false, message: "Anda tidak memiliki izin untuk mengakses log aktivitas" },
          { status: 403 }
        );
      }
      if (
        error.message.startsWith("INVALID_")
      ) {
        return NextResponse.json(
          { status: false, message: `Parameter query tidak valid (${error.message})` },
          { status: 400 }
        );
      }
    }

    console.error("GET /api/audit-logs error:", error);
    return NextResponse.json(
      { status: false, message: "Terjadi kesalahan saat mengambil log aktivitas" },
      { status: 500 }
    );
  }
}