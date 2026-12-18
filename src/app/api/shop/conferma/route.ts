// Ritorno dalla cassa Stripe: la pagina /checkout/success chiede qui com'e'
// andata. Se Stripe dice pagato e il webhook non e' ancora arrivato, il PDF
// parte da qui (consegnaOrdine e' idempotente, parte una volta sola).

import { NextRequest, NextResponse } from "next/server";
import { verificaOrdine } from "@/lib/negozio";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const ordine = typeof body?.ordine === "string" ? body.ordine.slice(0, 40) : "";
  const sessione = typeof body?.sessione === "string" ? body.sessione.slice(0, 200) : "";
  if (!ordine || !sessione.startsWith("cs_")) {
    return NextResponse.json({ stato: "sconosciuto" }, { status: 400 });
  }
  try {
    return NextResponse.json(await verificaOrdine(ordine, sessione));
  } catch (e) {
    console.error(`Conferma ordine ${ordine}:`, e);
    return NextResponse.json({ stato: "in attesa" }, { status: 500 });
  }
}
