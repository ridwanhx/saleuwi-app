import { NextResponse } from "next/server";
import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { createJenisIuranSchema } from "@/lib/validators/finance.schema";
import { parseJsonBody } from "@/lib/validators/parse-json";
import { createJenisIuran } from "@/services/finance/dues-type/create-dues-type";
import { retrieveJenisIuran } from "@/services/finance/dues-type/retrieve-dues-types";
import { financeErrorResponse } from "../_lib/errors";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("iuran:read");
    const scope = getScopeFilters(user, matchedRoles);

    const { searchParams } = new URL(req.url);
    const isAktifParam = searchParams.get("isAktif");
    const isAktif =
      isAktifParam === "true" ? true : isAktifParam === "false" ? false : undefined;

    const result = await retrieveJenisIuran({
      scope,
      rtId: searchParams.get("rtId") || undefined,
      isAktif,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data jenis iuran",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "GET /api/finance/dues-types",
      "Gagal mengambil data jenis iuran"
    );
  }
}

export async function POST(req: Request) {
  try {
    await requirePermission("iuran:manage");

    const parsed = await parseJsonBody(req, createJenisIuranSchema);
    if (!parsed.success) return parsed.response;

    const rt = await prisma.rt.findUnique({
      where: { id: parsed.data.rtId },
      select: { id: true, rwId: true },
    });
    if (!rt) throw new Error("RT_NOT_FOUND");

    const { user, matchedRoles } = await requirePermission("iuran:manage", {
      rtId: rt.id,
      rwId: rt.rwId,
    });

    const created = await createJenisIuran(
      parsed.data,
      extractAuditContext(req, user, matchedRoles)
    );

    return NextResponse.json(
      { status: true, message: "Jenis iuran berhasil dibuat", data: created },
      { status: 201 }
    );
  } catch (error) {
    return financeErrorResponse(
      error,
      "POST /api/finance/dues-types",
      "Gagal membuat jenis iuran"
    );
  }
}