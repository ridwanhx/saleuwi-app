import { NextResponse } from "next/server";
import { StatusLangganan } from "@/app/generated/prisma/enums";
import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { subscribeDuesSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { retrieveLanggananIuran } from "@/services/finance/subscription/retrieve-subscriptions";
import { subscribeDues } from "@/services/finance/subscription/subscribe-dues";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("iuran:read");
    const scope = getScopeFilters(user, matchedRoles);
    const maskNoKk = !hasPermission(user, "residents:read_sensitive");

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");
    if (
      statusParam &&
      !Object.values(StatusLangganan).includes(statusParam as StatusLangganan)
    ) {
      return NextResponse.json(
        { status: false, message: "Nilai status langganan tidak valid" },
        { status: 400 }
      );
    }

    const result = await retrieveLanggananIuran({
      scope,
      rtId: searchParams.get("rtId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      jenisIuranId: searchParams.get("jenisIuranId") || undefined,
      status: (statusParam as StatusLangganan) || undefined,
      maskNoKk,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data langganan iuran",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/subscriptions",
      "Gagal mengambil data langganan iuran"
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("iuran:manage");

    const parsed = await parseJsonBody(req, subscribeDuesSchema);
    if (!parsed.success) return parsed.response;

    const kk = await prisma.kartuKeluarga.findFirst({
      where: { id: parsed.data.kkId, deletedAt: null },
      select: { id: true, rtId: true, rt: { select: { rwId: true } } },
    });
    if (!kk) throw new Error("KK_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("iuran:manage", {
      rtId: kk.rtId,
      rwId: kk.rt.rwId,
    });

    const created = await subscribeDues(
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Langganan iuran berhasil diaktifkan", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/subscriptions",
      "Gagal mengaktifkan langganan iuran"
    );
  }
}