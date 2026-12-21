import { NextResponse } from "next/server";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import { retrieveTagihanById } from "@/services/finance/billing/retrieve-bill-by-id";
import { financeErrorResponse } from "../../_lib/errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { user, matchedRoles } = await requirePermission("tagihan:read");
    const { id } = await context.params;
    const scope = getScopeFilters(user, matchedRoles);
    const shouldMask = !hasPermission(user, "residents:read_sensitive");

    const data = await retrieveTagihanById(id, { scope, maskNoKk: shouldMask });
    if (!data) {
      return NextResponse.json(
        { status: false, message: "Tagihan tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { status: true, message: "Berhasil mengambil detail tagihan", data },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "[GET /api/finance/bills/[id]]",
      "Gagal mengambil detail tagihan"
    );
  }
}