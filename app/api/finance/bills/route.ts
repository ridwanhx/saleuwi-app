import { NextResponse } from "next/server";
import { StatusTagihan } from "@/app/generated/prisma/enums";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import { retrieveTagihan } from "@/services/finance/billing/retrieve-bills";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("tagihan:read");
    const scope = getScopeFilters(user, matchedRoles);
    const maskNoKk = !hasPermission(user, "residents:read_sensitive");

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");
    if (
      statusParam &&
      !Object.values(StatusTagihan).includes(statusParam as StatusTagihan)
    ) {
      return NextResponse.json(
        { status: false, message: "Nilai status tagihan tidak valid" },
        { status: 400 }
      );
    }

    const result = await retrieveTagihan({
      scope,
      rtId: searchParams.get("rtId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      jenisIuranId: searchParams.get("jenisIuranId") || undefined,
      status: (statusParam as StatusTagihan) || undefined,
      periode: searchParams.get("periode") || undefined,
      maskNoKk,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data tagihan",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/bills",
      "Gagal mengambil data tagihan"
    );
  }
}