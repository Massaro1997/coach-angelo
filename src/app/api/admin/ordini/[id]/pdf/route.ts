// Admin: rimanda al cliente la mail con il PDF di un ordine gia' pagato.

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { rimandaPdf, ErroreNegozio } from "@/lib/negozio";

export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  try {
    await rimandaPdf(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const status = e instanceof ErroreNegozio ? e.status : 500;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }
}
