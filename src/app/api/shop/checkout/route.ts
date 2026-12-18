// Cassa delle schede pronte: valida i dati, salva l'ordine e apre Stripe.
// Il prezzo NON arriva dal browser: lo prende apriCassa dal listino.

import { NextRequest, NextResponse } from "next/server";
import { apriCassa, ErroreNegozio } from "@/lib/negozio";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

function testo(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Ungültige Anfrage" }, { status: 400 });
  }

  const lingua = body.lingua === "it" ? "it" : "de";
  const nome = testo(body.nome, 60);
  const cognome = testo(body.cognome, 60);
  const email = testo(body.email, 120).toLowerCase();
  const prodotti = Array.isArray(body.prodotti)
    ? body.prodotti.filter((p: unknown): p is string => typeof p === "string")
    : [];
  const consensi = body.consensi || {};

  if (!nome || !cognome || !EMAIL.test(email)) {
    return NextResponse.json({ error: "Name und E-Mail bitte prüfen" }, { status: 400 });
  }
  // AGB, Datenschutz e il consenso a ricevere il PDF subito (che fa decadere
  // il recesso, § 356 Abs. 5 BGB): senza tutti e tre non si vende.
  if (consensi.agb !== true || consensi.privacy !== true || consensi.recesso !== true) {
    return NextResponse.json({ error: "Bitte alle Häkchen setzen" }, { status: 400 });
  }
  if (!prodotti.length) {
    return NextResponse.json({ error: "Warenkorb leer" }, { status: 400 });
  }

  try {
    const url = await apriCassa({ nome, cognome, email, lingua, prodotti });
    return NextResponse.json({ url });
  } catch (e) {
    if (e instanceof ErroreNegozio) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    console.error("Cassa schede pronte:", e);
    return NextResponse.json({ error: "Kasse nicht verfügbar" }, { status: 500 });
  }
}
