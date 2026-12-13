import { NextResponse } from "next/server";
import { StatusBansos } from "@/app/generated/prisma/enums";
import { extractAuditContext } from "@/lib/audit-context";
import { getScopeFilters, hasPermission, requirePermission } from "@/lib/authorize";
import prisma from "@/lib/prisma";
import { createRecipient } from "@/services/social-assistance/recipient/create-recipient";
import { retrieveRecipients } from "@/services/social-assistance/recipient/retrieve-recipients";
import { respond } from "../_lib";

export async function GET(req: Request) {
  try {
    const { user, matchedRoles } = await requirePermission("bansos:read");
    const maskNoKk = !hasPermission(user, "residents:read_sensitive");
    const scope = getScopeFilters(user, matchedRoles);

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");
    if (statusParam && !Object.values(StatusBansos).includes(statusParam as StatusBansos)) {
      return NextResponse.json(
        { status: false, message: "Nilai status bansos tidak valid" },
        { status: 400 }
      );
    }

    const result = await retrieveRecipients({
      scope,
      maskNoKk,
      programBansosId: searchParams.get("programBansosId") || undefined,
      kkId: searchParams.get("kkId") || undefined,
      rtId: searchParams.get("rtId") || undefined,
      status: (statusParam as StatusBansos) || undefined,
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      pageSize: Number(searchParams.get("pageSize")) || undefined,
    });

    return NextResponse.json(
      {
        status: true,
        message: "Berhasil mengambil data penerima bansos",
        data: result.data,
        meta: { total: result.total, page: result.page, pageSize: result.pageSize },
      },
      { status: 200 }
    );
  } catch (error) {
    // Memanfaatkan mapping error konsisten dari respond
    return respond("GET /api/social-assistance/recipients", "", async () => {
      throw error;
    });
  }
}

export const POST = (req: Request) =>
  respond(
    "POST /api/social-assistance/recipients",
    "Penerima bansos berhasil didaftarkan",
    async () => {
      await requirePermission("bansos:manage");
      const body = await req.json();

      const kkId = String(body.kkId ?? "").trim();
      if (!kkId) throw new Error("INVALID_KK_ID");

      const kk = await prisma.kartuKeluarga.findUnique({
        where: { id: kkId },
        select: { id: true, rtId: true, rt: { select: { rwId: true } } },
      });
      if (!kk) throw new Error("KK_NOT_FOUND");

      const { user, matchedRoles } = await requirePermission("bansos:manage", {
        kkId: kk.id,
        rtId: kk.rtId,
        rwId: kk.rt.rwId,
      });

      if (body.status !== undefined && !Object.values(StatusBansos).includes(body.status as StatusBansos)) {
        throw new Error("INVALID_STATUS");
      }

      return createRecipient(
        {
          programBansosId: String(body.programBansosId ?? ""),
          kkId,
          periodeMulai: body.periodeMulai,
          periodeSelesai: body.periodeSelesai ?? null,
          status: body.status as StatusBansos | undefined,
          noReferensi: body.noReferensi == null ? null : String(body.noReferensi),
          berkasId: body.berkasId == null ? null : String(body.berkasId),
          catatan: body.catatan == null ? null : String(body.catatan),
        },
        extractAuditContext(req, user, matchedRoles)
      );
    },
    201
  );